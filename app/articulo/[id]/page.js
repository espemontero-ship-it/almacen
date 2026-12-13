import { notFound } from 'next/navigation';
import Cabecera from '../../components/Cabecera';
import FichaNueva from './FichaNueva';
import { idiomaActual } from '../../../lib/idioma';
import { sesionActual } from '../../../lib/sesionActual';
const { obtenerArticulo } = require('../../../lib/datos.cjs');
const { eventosActivos, asignadoPorContenido } = require('../../../lib/eventos.cjs');

export const dynamic = 'force-dynamic';

export default async function Articulo({ params }) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();
  const idioma = await idiomaActual();
  const articulo = await obtenerArticulo(Number(id), idioma);
  if (!articulo) notFound();
  const sesion = await sesionActual();
  const puedeEditar = Boolean(sesion && ['admin', 'editor'].includes(sesion.rol));
  // «Mandar a evento» (solo administración): eventos activos y lo ya asignado de cada caja de este artículo.
  const esAdmin = sesion?.rol === 'admin';
  const eventos = esAdmin ? await eventosActivos() : null;
  const asignado = esAdmin ? Object.fromEntries(await asignadoPorContenido(articulo.sitios.map(s => s.contenidoId))) : null;
  return (
    <>
      <Cabecera volver idioma={idioma} />
      <main className="contenido reducido">
        <FichaNueva articulo={articulo} idioma={idioma} puedeEditar={puedeEditar} eventos={eventos} asignado={asignado} />
      </main>
    </>
  );
}
