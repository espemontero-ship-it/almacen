const { obtenerSesion } = require('../../../lib/auth.cjs');
const ev = require('../../../lib/eventos.cjs');

export const dynamic = 'force-dynamic';

// Lista de eventos: todo el mundo la ve; solo administración crea, renombra, cambia el estado, borra y toca zonas.
// «Cargado» lo marcan administración y edición (decidido por ella).
export async function POST(request) {
  const sesion = await obtenerSesion(request);
  const c = await request.json();
  if (c.accion === 'cargado' && sesion && ['admin', 'editor'].includes(sesion.rol)) {
    try {
      return Response.json({ ok: true, ...(await ev.marcarCargado(Number(c.id), Boolean(c.si), { id: sesion.id, nombre: sesion.nombre })) });
    } catch (error) {
      return Response.json({ error: error.message || 'No se ha podido guardar.' }, { status: 400 });
    }
  }
  if (!sesion || sesion.rol !== 'admin') return Response.json({ error: 'No autorizado' }, { status: 403 });
  try {
    switch (c.accion) {
      case 'crearEvento': return Response.json({ ok: true, evento: await ev.crearEvento(c.nombre) });
      case 'renombrarEvento': return Response.json({ ok: true, ...(await ev.renombrarEvento(Number(c.id), c.nombre)) });
      case 'estado': return Response.json({ ok: true, ...(await ev.cambiarEstado(Number(c.id), c.estado)) });
      case 'borrarEvento': return Response.json({ ok: true, ...(await ev.borrarEvento(Number(c.id))) });
      case 'recuperarEvento': return Response.json({ ok: true, ...(await ev.recuperarEvento(Number(c.id))) });
      case 'crearZona': return Response.json({ ok: true, zona: await ev.crearZona(Number(c.eventoId), c.nombre) });
      case 'renombrarZona': return Response.json({ ok: true, ...(await ev.renombrarZona(Number(c.id), c.nombre)) });
      case 'asignar': {
        // «Mandar a evento» puede mandarlo ya cargado (decidido por ella): entonces sale de la caja en el momento.
        const hecho = await ev.asignar(Number(c.eventoId), c.lineas);
        if (c.cargado) for (const id of hecho.ids) await ev.marcarCargado(id, true, { id: sesion.id, nombre: sesion.nombre });
        return Response.json({ ok: true, ...hecho });
      }
      case 'quitarLinea': return Response.json({ ok: true, ...(await ev.quitarLinea(Number(c.id))) });
      case 'quitarZona': return Response.json({ ok: true, ...(await ev.quitarZona(Number(c.id))) });
      default: return Response.json({ error: 'Acción no válida' }, { status: 400 });
    }
  } catch (error) {
    return Response.json({ error: error.message || 'No se ha podido guardar.' }, { status: 400 });
  }
}
