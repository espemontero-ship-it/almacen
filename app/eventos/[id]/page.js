import { notFound } from 'next/navigation';
import Cabecera from '../../components/Cabecera';
import PantallaEvento from './PantallaEvento';
import { idiomaActual } from '../../../lib/idioma';
import { sesionActual } from '../../../lib/sesionActual';
const { obtenerEvento } = require('../../../lib/eventos.cjs');

export const dynamic = 'force-dynamic';

// Pantalla de un evento, copiada de la de una caja (elegido por ella): arriba nombre ✎, Activo / Antiguo,
// "Añadir zona" y "Borrar evento"; debajo, la tabla de zonas como la de artículos de la caja.
export default async function Evento({ params }) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();
  const idioma = await idiomaActual();
  const evento = await obtenerEvento(Number(id));
  if (!evento) notFound();
  const sesion = await sesionActual();
  const esAdmin = sesion?.rol === 'admin';
  return (
    <>
      <Cabecera volver idioma={idioma} />
      <main className="contenido reducido pagina-caja">
        <PantallaEvento evento={evento} idioma={idioma} esAdmin={esAdmin} />
      </main>
    </>
  );
}
