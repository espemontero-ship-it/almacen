import { notFound } from 'next/navigation';
import Cabecera from '../../../components/Cabecera';
import PrepararLista from './PrepararLista';
import { idiomaActual } from '../../../../lib/idioma';
import { sesionActual } from '../../../../lib/sesionActual';
const { obtenerEvento, asignadoPorContenido } = require('../../../../lib/eventos.cjs');
const { listarTodo } = require('../../../../lib/datos.cjs');

export const dynamic = 'force-dynamic';

// Preparar la lista de recogida de un evento (elegido por ella): la Lista del inicio con todo el almacén,
// con casilla, Cuántos y Zona en cada fila. Solo administración asigna.
export default async function Preparar({ params }) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();
  const sesion = await sesionActual();
  if (sesion?.rol !== 'admin') notFound();
  const idioma = await idiomaActual();
  const evento = await obtenerEvento(Number(id));
  if (!evento) notFound();
  const asignado = await asignadoPorContenido();
  // Lo ya asignado en los eventos activos se descuenta: cada fila trae cuánto queda sin asignar.
  const filas = (await listarTodo(idioma)).map(f => ({ ...f, asignado: asignado.get(f.id) || 0 }));
  return (
    <>
      <Cabecera volver idioma={idioma} />
      <PrepararLista evento={evento} filas={filas} idioma={idioma} />
    </>
  );
}
