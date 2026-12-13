const { query } = require('./db.cjs');

const texto = v => String(v ?? '').replace(/\s+/g, ' ').trim();

function nombreObligatorio(nombre) {
  const n = texto(nombre);
  if (!n) throw new Error('Falta el nombre.');
  return n;
}

// Eventos sin borrar, el más nuevo arriba, cada uno con sus zonas.
// Eventos activos con sus zonas, para «Mandar a evento» desde una caja o un artículo.
async function eventosActivos() {
  return (await listarEventos()).filter(e => e.estado === 'activo');
}

async function listarEventos() {
  const e = await query('SELECT id, nombre, estado, creado FROM eventos WHERE borrado IS NULL ORDER BY creado DESC, id DESC');
  const z = await query(
    'SELECT z.id, z.evento_id, z.nombre FROM evento_zonas z JOIN eventos e ON e.id = z.evento_id WHERE e.borrado IS NULL ORDER BY z.id'
  );
  return e.rows.map(ev => ({ ...ev, zonas: z.rows.filter(zona => zona.evento_id === ev.id).map(({ id, nombre }) => ({ id, nombre })) }));
}

// Papelera: borrados en los últimos 30 días.
async function eventosBorrados() {
  const r = await query(
    "SELECT id, nombre, borrado FROM eventos WHERE borrado IS NOT NULL AND borrado > now() - interval '30 days' ORDER BY borrado DESC"
  );
  return r.rows;
}

// Un evento sin borrar con sus zonas, para su pantalla.
async function obtenerEvento(id) {
  const e = await query('SELECT id, nombre, estado FROM eventos WHERE id = $1 AND borrado IS NULL', [id]);
  if (!e.rows[0]) return null;
  const z = await query('SELECT id, nombre FROM evento_zonas WHERE evento_id = $1 ORDER BY id', [id]);
  return { ...e.rows[0], zonas: z.rows };
}

async function crearEvento(nombre) {
  const r = await query('INSERT INTO eventos (nombre) VALUES ($1) RETURNING id, nombre, estado', [nombreObligatorio(nombre)]);
  return r.rows[0];
}

async function renombrarEvento(id, nombre) {
  const n = nombreObligatorio(nombre);
  await query('UPDATE eventos SET nombre = $2 WHERE id = $1', [id, n]);
  return { nombre: n };
}

async function cambiarEstado(id, estado) {
  if (!['activo', 'antiguo'].includes(estado)) throw new Error('Estado no válido.');
  await query('UPDATE eventos SET estado = $2 WHERE id = $1', [id, estado]);
  return { estado };
}

async function borrarEvento(id) {
  await query('UPDATE eventos SET borrado = now() WHERE id = $1 AND borrado IS NULL', [id]);
  return {};
}

async function recuperarEvento(id) {
  await query('UPDATE eventos SET borrado = NULL WHERE id = $1', [id]);
  return {};
}

async function crearZona(eventoId, nombre) {
  const r = await query('INSERT INTO evento_zonas (evento_id, nombre) VALUES ($1, $2) RETURNING id, nombre', [eventoId, nombreObligatorio(nombre)]);
  return r.rows[0];
}

async function renombrarZona(id, nombre) {
  const n = nombreObligatorio(nombre);
  await query('UPDATE evento_zonas SET nombre = $2 WHERE id = $1', [id, n]);
  return { nombre: n };
}

async function quitarZona(id) {
  await query('DELETE FROM evento_zonas WHERE id = $1', [id]);
  return {};
}

// Asignar a un evento: cada línea es una fila de contenido (artículo en una caja, con su talla), cuántos y la zona.
// No se puede asignar más de lo que hay en esa caja (las rotas cuentan). Asignar no toca las cajas.
async function asignar(eventoId, lineas) {
  if (!Array.isArray(lineas) || lineas.length === 0) throw new Error('No hay nada elegido.');
  const ev = await query('SELECT id FROM eventos WHERE id = $1 AND borrado IS NULL', [eventoId]);
  if (!ev.rows[0]) throw new Error('El evento no existe.');
  const filas = [];
  const pedido = new Map(); // contenido → lo que se pide en esta misma asignación
  for (const l of lineas) {
    const cantidad = Number(l.cantidad);
    const c = await query(
      'SELECT c.id, c.articulo_id, c.sitio_id, c.talla, c.cantidad FROM contenido c JOIN sitios s ON s.id = c.sitio_id WHERE c.id = $1 AND c.borrado IS NULL AND s.borrado IS NULL',
      [Number(l.contenidoId)]
    );
    const fila = c.rows[0];
    if (!fila) throw new Error('Una de las líneas ya no está en el almacén.');
    if (!Number.isInteger(cantidad) || cantidad < 1) throw new Error('Falta cuántos en alguna línea.');
    // Decidido por ella: lo ya asignado en todos los eventos activos cuenta; no se asigna más de lo que queda.
    const ya = (await asignadoPorContenido([fila.id])).get(fila.id) || 0;
    const quedan = fila.cantidad - ya - (pedido.get(fila.id) || 0);
    if (cantidad > quedan) throw new Error(quedan > 0 ? `Solo quedan ${quedan} sin asignar en esa caja.` : 'Eso ya está asignado entero en los eventos activos.');
    pedido.set(fila.id, (pedido.get(fila.id) || 0) + cantidad);
    let zonaId = null;
    if (l.zonaId) {
      const z = await query('SELECT id FROM evento_zonas WHERE id = $1 AND evento_id = $2', [Number(l.zonaId), eventoId]);
      if (!z.rows[0]) throw new Error('La zona no es de este evento.');
      zonaId = z.rows[0].id;
    }
    filas.push({ fila, cantidad, zonaId });
  }
  const ids = [];
  for (const { fila, cantidad, zonaId } of filas) {
    const r = await query(
      'INSERT INTO evento_lineas (evento_id, zona_id, contenido_id, articulo_id, sitio_id, talla, cantidad) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id',
      [eventoId, zonaId, fila.id, fila.articulo_id, fila.sitio_id, fila.talla, cantidad]
    );
    ids.push(r.rows[0].id);
  }
  return { asignadas: filas.length, ids };
}

// Cuánto hay ya asignado de cada fila de caja, sumando todos los eventos activos (sin borrar).
// Lo ya cargado no cuenta: ya salió de la caja.
async function asignadoPorContenido(ids) {
  const r = await query(
    `SELECT l.contenido_id, SUM(l.cantidad)::int AS n FROM evento_lineas l JOIN eventos e ON e.id = l.evento_id
     WHERE e.estado = 'activo' AND e.borrado IS NULL AND NOT l.recogido AND l.contenido_id IS NOT NULL ${ids ? 'AND l.contenido_id = ANY($1)' : ''}
     GROUP BY l.contenido_id`,
    ids ? [ids] : []
  );
  return new Map(r.rows.map(x => [x.contenido_id, x.n]));
}

// Lista de recogida de un evento, con el nombre del artículo y el código de la caja.
async function lineasEvento(eventoId, idioma) {
  const nombre = idioma === 'en' ? 'COALESCE(a.nombre_en, a.nombre)' : 'COALESCE(a.nombre_es, a.nombre)';
  const r = await query(
    `SELECT l.id, l.zona_id, l.cantidad, l.talla, l.recogido, l.sitio_id, s.codigo, s.nombre AS sitio_nombre, ${nombre} AS nombre, a.foto_clave
     FROM evento_lineas l JOIN articulos a ON a.id = l.articulo_id LEFT JOIN sitios s ON s.id = l.sitio_id
     WHERE l.evento_id = $1 ORDER BY lower(${nombre}), l.id`,
    [eventoId]
  );
  // Foto de cada artículo, para que quien carga sepa qué busca.
  const { conFotos } = require('./fotos.cjs');
  const fotos = new Map();
  for (const f of r.rows) if (f.foto_clave && !fotos.has(f.foto_clave)) fotos.set(f.foto_clave, null);
  await Promise.all([...fotos.keys()].map(async k => fotos.set(k, (await conFotos([{ foto_clave: k }]))[0].foto_url)));
  return r.rows.map(f => ({ ...f, foto_url: f.foto_clave ? fotos.get(f.foto_clave) : null }));
}

async function quitarLinea(id) {
  const r = await query('SELECT recogido FROM evento_lineas WHERE id = $1', [id]);
  if (r.rows[0]?.recogido) throw new Error('Está cargado: primero quita el «Cargado».');
  await query('DELETE FROM evento_lineas WHERE id = $1', [id]);
  return {};
}

// «Cargado» (decidido por ella): al marcarlo se resta de su caja lo de esa línea; si la caja se queda a 0 de ese
// artículo, sale de la caja. Al desmarcarlo vuelve a sumarse a la caja. Queda en el historial.
async function marcarCargado(id, si, quien) {
  const { apuntar } = require('./edicion.cjs');
  const r = await query(
    'SELECT l.*, e.nombre AS evento FROM evento_lineas l JOIN eventos e ON e.id = l.evento_id WHERE l.id = $1 AND e.borrado IS NULL',
    [id]
  );
  const l = r.rows[0];
  if (!l) throw new Error('Esa línea ya no está en la lista.');
  if (Boolean(si) === l.recogido) return { id, recogido: l.recogido };
  const c = l.contenido_id ? (await query('SELECT id, cantidad, borrado FROM contenido WHERE id = $1', [l.contenido_id])).rows[0] : null;
  const detalle = { cantidad: l.cantidad, talla: l.talla, evento: l.evento };
  if (si) {
    if (!c || c.borrado) throw new Error('Eso ya no está en la caja.');
    if (c.cantidad < l.cantidad) throw new Error(`En la caja solo hay ${c.cantidad}.`);
    const queda = c.cantidad - l.cantidad;
    if (queda <= 0) await query('UPDATE contenido SET borrado = now() WHERE id = $1', [c.id]);
    else await query('UPDATE contenido SET cantidad = $2, rotos = LEAST(rotos, $2) WHERE id = $1', [c.id, queda]);
    await query('UPDATE evento_lineas SET recogido = true WHERE id = $1', [id]);
    await apuntar(quien, { sitioId: l.sitio_id, articuloId: l.articulo_id, contenidoId: c.id, accion: 'cargar', detalle });
  } else {
    if (!c) throw new Error('La fila de esa caja ya no existe.');
    if (c.borrado) await query('UPDATE contenido SET borrado = NULL, cantidad = $2, rotos = 0 WHERE id = $1', [c.id, l.cantidad]);
    else await query('UPDATE contenido SET cantidad = cantidad + $2 WHERE id = $1', [c.id, l.cantidad]);
    await query('UPDATE evento_lineas SET recogido = false WHERE id = $1', [id]);
    await apuntar(quien, { sitioId: l.sitio_id, articuloId: l.articulo_id, contenidoId: c.id, accion: 'descargar', detalle });
  }
  return { id, recogido: Boolean(si) };
}

module.exports = {
  asignar, eventosActivos, asignadoPorContenido, lineasEvento, quitarLinea, marcarCargado,
  listarEventos, eventosBorrados, obtenerEvento, crearEvento, renombrarEvento, cambiarEstado, borrarEvento, recuperarEvento,
  crearZona, renombrarZona, quitarZona,
};
