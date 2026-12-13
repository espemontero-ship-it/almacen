import { createRequire } from 'module';
import { describe, it, expect, beforeAll } from 'vitest';
import { usuarios, auth, db } from './ayuda.js';
import { POST } from '../app/api/eventos/route.js';

const requerir = createRequire(import.meta.url);
const ev = () => requerir('../lib/eventos.cjs');

const ids = {};
beforeAll(async () => {
  for (const rol of ['admin', 'editor', 'consulta']) {
    ids[rol] = await usuarios().crearUsuario({ usuario: `${rol}-ev`, nombre: `Persona ${rol}`, rol });
  }
});

async function peticion(rol, cuerpo) {
  const token = rol ? await auth().crearTokenSesion({ id: ids[rol], nombre: `Persona ${rol}`, rol }) : null;
  return { url: 'http://localhost/api/eventos', cookies: { get: () => (token ? { value: token } : undefined) }, json: async () => cuerpo };
}

describe('lista de eventos', () => {
  it('70. un evento nuevo empieza activo; sin nombre no se crea; el más nuevo sale arriba', async () => {
    const a = await ev().crearEvento('Larp de otoño');
    expect(a).toMatchObject({ nombre: 'Larp de otoño', estado: 'activo' });
    await db().query("UPDATE eventos SET creado = now() - interval '1 day' WHERE id = $1", [a.id]);
    await ev().crearEvento('  Feria   medieval ');
    await expect(ev().crearEvento('  ')).rejects.toThrow('Falta el nombre');
    expect((await ev().listarEventos()).map(e => e.nombre)).toEqual(['Feria medieval', 'Larp de otoño']);
  });

  it('71. el nombre se cambia y no puede quedar vacío', async () => {
    const [feria] = await ev().listarEventos();
    await ev().renombrarEvento(feria.id, 'Feria de Cuenca');
    expect((await ev().listarEventos())[0].nombre).toBe('Feria de Cuenca');
    await expect(ev().renombrarEvento(feria.id, ' ')).rejects.toThrow('Falta el nombre');
  });

  it('72. el estado pasa de activo a antiguo y vuelve; no admite otros', async () => {
    const [feria] = await ev().listarEventos();
    await ev().cambiarEstado(feria.id, 'antiguo');
    expect((await ev().listarEventos())[0].estado).toBe('antiguo');
    await ev().cambiarEstado(feria.id, 'activo');
    expect((await ev().listarEventos())[0].estado).toBe('activo');
    await expect(ev().cambiarEstado(feria.id, 'cerrado')).rejects.toThrow();
  });

  it('73. las zonas se crean, se renombran y se quitan, cada una en su evento', async () => {
    const [feria, larp] = await ev().listarEventos();
    const taberna = await ev().crearZona(feria.id, 'Taberna');
    await ev().crearZona(larp.id, 'Campamento');
    await ev().renombrarZona(taberna.id, ' Taberna  del puerto ');
    let lista = await ev().listarEventos();
    expect(lista[0].zonas.map(z => z.nombre)).toEqual(['Taberna del puerto']);
    expect(lista[1].zonas.map(z => z.nombre)).toEqual(['Campamento']);
    await expect(ev().crearZona(feria.id, ' ')).rejects.toThrow('Falta el nombre');
    await ev().quitarZona(taberna.id);
    lista = await ev().listarEventos();
    expect(lista[0].zonas).toEqual([]);
  });

  it('74. borrar lo manda a la papelera con sus zonas; recuperar lo devuelve tal cual', async () => {
    const [, larp] = await ev().listarEventos();
    await ev().borrarEvento(larp.id);
    expect((await ev().listarEventos()).map(e => e.nombre)).toEqual(['Feria de Cuenca']);
    expect((await ev().eventosBorrados()).map(e => e.nombre)).toEqual(['Larp de otoño']);
    await ev().recuperarEvento(larp.id);
    const vuelto = (await ev().listarEventos()).find(e => e.id === larp.id);
    expect(vuelto.zonas.map(z => z.nombre)).toEqual(['Campamento']);
    expect(await ev().eventosBorrados()).toEqual([]);
  });

  it('75. en la papelera solo salen los borrados de los últimos 30 días', async () => {
    const viejo = await ev().crearEvento('Viejo');
    await db().query("UPDATE eventos SET borrado = now() - interval '31 days' WHERE id = $1", [viejo.id]);
    expect((await ev().eventosBorrados()).map(e => e.nombre)).not.toContain('Viejo');
  });
});

describe('permisos de la lista de eventos', () => {
  it('76. solo administración crea, renombra, cambia estado, borra y toca zonas', async () => {
    const [feria] = await ev().listarEventos();
    const acciones = [
      { accion: 'crearEvento', nombre: 'X' },
      { accion: 'renombrarEvento', id: feria.id, nombre: 'X' },
      { accion: 'estado', id: feria.id, estado: 'antiguo' },
      { accion: 'borrarEvento', id: feria.id },
      { accion: 'crearZona', eventoId: feria.id, nombre: 'X' },
    ];
    for (const cuerpo of acciones) {
      expect((await POST(await peticion('editor', cuerpo))).status).toBe(403);
      expect((await POST(await peticion('consulta', cuerpo))).status).toBe(403);
      expect((await POST(await peticion(null, cuerpo))).status).toBe(403);
    }
    expect((await ev().listarEventos())[0]).toMatchObject({ nombre: 'Feria de Cuenca', estado: 'activo', zonas: [] });
    expect((await POST(await peticion('admin', { accion: 'crearZona', eventoId: feria.id, nombre: 'Escenario' }))).status).toBe(200);
  });
});

describe('asignar a la lista de recogida', () => {
  it('117. se asigna cuántos de una caja (y talla) a una zona; no más de lo que hay; la lista sale con caja y zona', async () => {
    const { query } = db();
    const ed = requerir('../lib/edicion.cjs');
    const ADMIN = { id: ids.admin, nombre: 'Persona admin' };
    const caja = (await ed.crearCaja({ letra: 'Q', numero: 7, nombre: 'eventos' }, ADMIN)).id;
    const foco = (await ed.crearArticulo({ es: 'Foco', en: 'Spotlight', sitioId: caja, cantidad: 4 }, ADMIN)).articuloId;
    const fila = (await query('SELECT id FROM contenido WHERE sitio_id = $1 AND articulo_id = $2', [caja, foco])).rows[0].id;
    const evento = await ev().crearEvento('Feria de prueba');
    const zona = await ev().crearZona(evento.id, 'Escenario');
    await expect(ev().asignar(evento.id, [{ contenidoId: fila, cantidad: 5, zonaId: zona.id }])).rejects.toThrow('Solo quedan 4');
    await expect(ev().asignar(evento.id, [{ contenidoId: fila, cantidad: 0, zonaId: zona.id }])).rejects.toThrow('Falta cuántos');
    expect(await ev().asignar(evento.id, [{ contenidoId: fila, cantidad: 4, zonaId: zona.id }])).toMatchObject({ asignadas: 1 });
    const lineas = await ev().lineasEvento(evento.id, 'es');
    expect(lineas).toHaveLength(1);
    expect(lineas[0]).toMatchObject({ nombre: 'Foco', cantidad: 4, codigo: 'Q7', zona_id: zona.id, recogido: false });
    expect((await query('SELECT cantidad FROM contenido WHERE id = $1', [fila])).rows[0].cantidad).toBe(4);
    expect((await POST(await peticion('editor', { accion: 'asignar', eventoId: evento.id, lineas: [] }))).status).toBe(403);
    await ev().quitarLinea(lineas[0].id);
    expect(await ev().lineasEvento(evento.id, 'es')).toHaveLength(0);
  });
});

describe('no se asigna dos veces lo mismo', () => {
  it('118. lo asignado en cualquier evento activo se descuenta; un evento antiguo deja de contar', async () => {
    const { query } = db();
    const ed = requerir('../lib/edicion.cjs');
    const ADMIN = { id: ids.admin, nombre: 'Persona admin' };
    const caja = (await ed.crearCaja({ letra: 'Q', numero: 8 }, ADMIN)).id;
    const silla = (await ed.crearArticulo({ es: 'Silla', en: 'Chair', sitioId: caja, cantidad: 5 }, ADMIN)).articuloId;
    const fila = (await query('SELECT id FROM contenido WHERE sitio_id = $1 AND articulo_id = $2', [caja, silla])).rows[0].id;
    const a = await ev().crearEvento('Boda A');
    const b = await ev().crearEvento('Boda B');
    expect(await ev().asignar(a.id, [{ contenidoId: fila, cantidad: 3 }])).toMatchObject({ asignadas: 1 });
    await expect(ev().asignar(a.id, [{ contenidoId: fila, cantidad: 3 }])).rejects.toThrow('Solo quedan 2');
    await expect(ev().asignar(b.id, [{ contenidoId: fila, cantidad: 1 }, { contenidoId: fila, cantidad: 2 }])).rejects.toThrow('Solo quedan 1');
    expect(await ev().asignar(b.id, [{ contenidoId: fila, cantidad: 2 }])).toMatchObject({ asignadas: 1 });
    await expect(ev().asignar(b.id, [{ contenidoId: fila, cantidad: 1 }])).rejects.toThrow('asignado entero');
    expect((await ev().asignadoPorContenido()).get(fila)).toBe(5);
    await ev().cambiarEstado(a.id, 'antiguo');
    expect((await ev().asignadoPorContenido()).get(fila)).toBe(2);
    expect(await ev().asignar(b.id, [{ contenidoId: fila, cantidad: 3 }])).toMatchObject({ asignadas: 1 });
  });
});

describe('cargado', () => {
  it('119. al cargar se resta de la caja (y sale si queda a 0); al desmarcar vuelve; edición puede, consulta no; queda en el historial', async () => {
    const { query } = db();
    const ed = requerir('../lib/edicion.cjs');
    const ADMIN = { id: ids.admin, nombre: 'Persona admin' };
    const caja = (await ed.crearCaja({ letra: 'Q', numero: 9 }, ADMIN)).id;
    const mesa = (await ed.crearArticulo({ es: 'Mesa', en: 'Table', sitioId: caja, cantidad: 5 }, ADMIN)).articuloId;
    const fila = (await query('SELECT id FROM contenido WHERE sitio_id = $1 AND articulo_id = $2', [caja, mesa])).rows[0].id;
    const evento = await ev().crearEvento('Feria de carga');
    await ev().asignar(evento.id, [{ contenidoId: fila, cantidad: 3 }, { contenidoId: fila, cantidad: 2 }]);
    const [a, b] = await ev().lineasEvento(evento.id, 'es');
    const cant = async () => (await query('SELECT cantidad, borrado FROM contenido WHERE id = $1', [fila])).rows[0];
    expect((await POST(await peticion('consulta', { accion: 'cargado', id: a.id, si: true }))).status).toBe(403);
    expect((await POST(await peticion('editor', { accion: 'cargado', id: a.id, si: true }))).status).toBe(200);
    expect(await cant()).toMatchObject({ cantidad: 2, borrado: null });
    await expect(ev().quitarLinea(a.id)).rejects.toThrow('Está cargado');
    expect((await ev().asignadoPorContenido()).get(fila)).toBe(2);
    await ev().marcarCargado(b.id, true, ADMIN);
    expect((await cant()).borrado).not.toBeNull();
    await ev().marcarCargado(b.id, false, ADMIN);
    expect(await cant()).toMatchObject({ cantidad: 2, borrado: null });
    await ev().marcarCargado(a.id, false, ADMIN);
    expect((await cant()).cantidad).toBe(5);
    const h = (await query("SELECT accion FROM cambios WHERE contenido_id = $1 AND accion IN ('cargar', 'descargar') ORDER BY id", [fila])).rows.map(r => r.accion);
    expect(h).toEqual(['cargar', 'cargar', 'descargar', 'descargar']);
  });
});

describe('mandar a evento ya cargado', () => {
  it('120. asignar con «Ya cargado» resta de la caja al momento; sin él, no', async () => {
    const { query } = db();
    const ed = requerir('../lib/edicion.cjs');
    const ADMIN = { id: ids.admin, nombre: 'Persona admin' };
    const caja = (await ed.crearCaja({ letra: 'Q', numero: 10 }, ADMIN)).id;
    const vaso = (await ed.crearArticulo({ es: 'Vaso', en: 'Glass', sitioId: caja, cantidad: 6 }, ADMIN)).articuloId;
    const fila = (await query('SELECT id FROM contenido WHERE sitio_id = $1 AND articulo_id = $2', [caja, vaso])).rows[0].id;
    const evento = await ev().crearEvento('Feria de mandar');
    expect((await POST(await peticion('admin', { accion: 'asignar', eventoId: evento.id, lineas: [{ contenidoId: fila, cantidad: 2 }], cargado: true }))).status).toBe(200);
    expect((await query('SELECT cantidad FROM contenido WHERE id = $1', [fila])).rows[0].cantidad).toBe(4);
    expect((await POST(await peticion('admin', { accion: 'asignar', eventoId: evento.id, lineas: [{ contenidoId: fila, cantidad: 1 }] }))).status).toBe(200);
    expect((await query('SELECT cantidad FROM contenido WHERE id = $1', [fila])).rows[0].cantidad).toBe(4);
    expect((await ev().lineasEvento(evento.id, 'es')).map(l => l.recogido).sort()).toEqual([false, true]);
    expect((await ev().eventosActivos()).some(e => e.id === evento.id)).toBe(true);
  });
});
