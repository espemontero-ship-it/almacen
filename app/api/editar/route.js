const { obtenerSesion } = require('../../../lib/auth.cjs');
const ed = require('../../../lib/edicion.cjs');

export const dynamic = 'force-dynamic';

export async function POST(request) {
  const sesion = await obtenerSesion(request);
  if (!sesion || !['admin', 'editor'].includes(sesion.rol)) {
    return Response.json({ error: 'No autorizado' }, { status: 403 });
  }
  const quien = { id: sesion.id, nombre: sesion.nombre };
  const c = await request.json();
  try {
    switch (c.accion) {
      case 'cantidad':
        return Response.json({ ok: true, fila: await ed.cambiarCantidad(Number(c.id), c.cantidad, quien) });
      case 'rotos':
        return Response.json({ ok: true, fila: await ed.cambiarRotos(Number(c.id), c.rotos, quien) });
      case 'comentarios':
        return Response.json({ ok: true, fila: await ed.cambiarComentarios(Number(c.id), c.comentarios, quien) });
      case 'quitar':
        return Response.json({ ok: true, fila: await ed.quitar(Number(c.id), quien) });
      case 'recuperar':
        return Response.json({ ok: true, fila: await ed.recuperar(Number(c.id), quien) });
      case 'anadir':
        return Response.json({
          ok: true,
          fila: await ed.anadir(
            { sitioId: Number(c.sitioId), articuloId: Number(c.articuloId), cantidad: c.cantidad, talla: c.talla },
            quien
          ),
        });
      case 'crearArticulo':
        return Response.json({ ok: true, ...(await ed.crearArticulo({ ...c, sitioId: c.sitioId ? Number(c.sitioId) : null, soloCatalogo: Boolean(c.soloCatalogo) }, quien)) });
      case 'nombre':
        return Response.json({ ok: true, nombres: await ed.cambiarNombres(Number(c.id), { idioma: c.idioma, nombre: c.nombre }, quien) });
      case 'sinonimos':
        return Response.json({ ok: true, nombres: await ed.cambiarNombres(Number(c.id), { sinonimos: c.sinonimos }, quien) });
      case 'abrirInventario':
        if (sesion.rol !== 'admin') return Response.json({ error: 'Solo administración puede abrir inventarios.' }, { status: 403 });
        return Response.json({ ok: true, ...(await ed.abrirInventario(c, quien)) });
      case 'cerrarInventario':
        if (sesion.rol !== 'admin') return Response.json({ error: 'Solo administración puede cerrar inventarios.' }, { status: 403 });
        return Response.json({ ok: true, inventario: await ed.cerrarInventario(Number(c.id)) });
      case 'estadoRevision':
        return Response.json({ ok: true, ...(await ed.estadoRevision(Number(c.sitioId), quien)) });
      case 'empezarRevision':
        return Response.json({ ok: true, ...(await ed.empezarRevision(Number(c.sitioId), quien)) });
      case 'marcarRevision':
        return Response.json(await ed.marcarRevision(Number(c.sitioId), Number(c.id), Boolean(c.marcado), quien));
      case 'marcarTodas':
        return Response.json(await ed.marcarTodas(Number(c.sitioId), quien));
      case 'saltarFoto':
        return Response.json(await ed.saltarFoto(Number(c.sitioId), Number(c.id)));
      case 'revisarCaja':
        return Response.json({ ok: true, ...(await ed.revisarCaja(Number(c.sitioId), quien)) });
      case 'llenado':
        return Response.json({ ok: true, ...(await ed.cambiarLlenado(Number(c.sitioId), c.llenado, quien)) });
      case 'deshacerMovimiento':
        return Response.json({ ok: true, ...(await ed.deshacerMovimiento(c.grupo, quien)) });
      case 'moverArticulos':
        return Response.json({ ok: true, ...(await ed.moverArticulos(c, quien)) });
      case 'borrarCaja':
        return Response.json({ ok: true, ...(await ed.borrarCaja(Number(c.sitioId), quien)) });
      case 'recuperarCaja':
        return Response.json({ ok: true, ...(await ed.recuperarCaja(Number(c.sitioId), quien)) });
      case 'cambiarCodigo':
        return Response.json({ ok: true, ...(await ed.cambiarCodigo(Number(c.sitioId), c, quien)) });
      case 'crearCaja':
        return Response.json({ ok: true, caja: await ed.crearCaja(c, quien) });
      default:
        return Response.json({ error: 'Acción no válida' }, { status: 400 });
    }
  } catch (error) {
    return Response.json({ error: error.message || 'No se ha podido guardar.' }, { status: 400 });
  }
}
