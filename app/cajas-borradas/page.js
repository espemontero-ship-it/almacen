import { notFound } from 'next/navigation';
import Cabecera from '../components/Cabecera';
import ListaBorradas from './ListaBorradas';
import { idiomaActual } from '../../lib/idioma';
import { sesionActual } from '../../lib/sesionActual';
const { cajasBorradas } = require('../../lib/edicion.cjs');

export const dynamic = 'force-dynamic';

const T = {
  es: { titulo: 'Cajas borradas', vacio: 'No hay cajas borradas.' },
  en: { titulo: 'Deleted boxes', vacio: 'There are no deleted boxes.' },
};

// Todas las cajas borradas (se guardan para siempre), la más reciente arriba, con "Recuperar". Pedida por ella el
// 2026-12-13 porque recuperar desde el Historial era incómodo. Solo edición y administración (los que pueden borrar).
export default async function CajasBorradas() {
  const sesion = await sesionActual();
  if (!sesion || !['admin', 'editor'].includes(sesion.rol)) notFound();
  const idioma = await idiomaActual();
  const x = T[idioma === 'en' ? 'en' : 'es'];
  const cajas = await cajasBorradas();
  return (
    <>
      <Cabecera volver idioma={idioma} />
      <main className="contenido reducido">
        <h1 className="sitio-titulo">{x.titulo}</h1>
        {!cajas.length && <p className="aviso">{x.vacio}</p>}
        {cajas.length > 0 && <ListaBorradas cajas={cajas.map(c => ({ ...c, borrado: new Date(c.borrado).toISOString() }))} idioma={idioma} />}
      </main>
    </>
  );
}
