const { query } = require('./db.cjs');

const texto = v => String(v ?? '').replace(/\s+/g, ' ').trim();

function nombreObligatorio(nombre) {
  const n = texto(nombre);
  if (!n) throw new Error('Falta el nombre.');
  return n;
}

// Eventos sin borrar, el más nuevo arriba, cada uno con sus zonas.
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

module.exports = {
  listarEventos, eventosBorrados, obtenerEvento, crearEvento, renombrarEvento, cambiarEstado, borrarEvento, recuperarEvento,
  crearZona, renombrarZona, quitarZona,
};
