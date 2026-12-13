const { reconocerFoto } = require('../../../lib/reconocerFoto.cjs');
const { obtenerSesion } = require('../../../lib/auth.cjs');

export const dynamic = 'force-dynamic';

// «Reconocer con IA» en Crear artículo nuevo (solo quien edita): opciones de qué es el objeto de la foto.
export async function POST(request) {
  const sesion = await obtenerSesion(request);
  if (!sesion || !['admin', 'editor'].includes(sesion.rol)) return Response.json({ error: 'No autorizado' }, { status: 403 });
  const { imagen } = await request.json().catch(() => ({}));
  try {
    return Response.json(await reconocerFoto(imagen));
  } catch (error) {
    return Response.json({ error: error.message }, { status: 400 });
  }
}
