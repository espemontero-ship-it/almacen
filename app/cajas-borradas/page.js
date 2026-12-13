import { notFound } from 'next/navigation';
import Cabecera from '../components/Cabecera';
import RecuperarCaja from '../components/RecuperarCaja';
import { idiomaActual } from '../../lib/idioma';
import { sesionActual } from '../../lib/sesionActual';
const { cajasBorradas } = require('../../lib/edicion.cjs');

export const dynamic = 'force-dynamic';

const T = {
  es: { titulo: 'Cajas borradas', vacio: 'No hay cajas borradas.', borrada: f => `borrada el ${f}`, por: q => `por ${q}`, recuperar: 'Recuperar' },
  en: { titulo: 'Deleted boxes', vacio: 'There are no deleted boxes.', borrada: f => `deleted on ${f}`, por: q => `by ${q}`, recuperar: 'Restore' },
};

// Todas las cajas borradas (se guardan para siempre), la más reciente arriba, con "Recuperar". Pedida por ella el
// 2026-12-13 porque recuperar desde el Historial era incómodo. Solo edición y administración (los que pueden borrar).
export default async function CajasBorradas() {
  const sesion = await sesionActual();
  if (!sesion || !['admin', 'editor'].includes(sesion.rol)) notFound();
  const idioma = await idiomaActual();
  const x = T[idioma === 'en' ? 'en' : 'es'];
  const fecha = f => new Intl.DateTimeFormat(idioma === 'en' ? 'en-GB' : 'es-ES', { timeZone: 'Europe/Madrid', day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(f));
  const cajas = await cajasBorradas();
  return (
    <>
      <Cabecera volver idioma={idioma} />
      <main className="contenido reducido">
        <h1 className="sitio-titulo">{x.titulo}</h1>
        {!cajas.length && <p className="aviso">{x.vacio}</p>}
        {cajas.length > 0 && (
          <ul className="lista">
            {cajas.map(c => (
              <li key={c.id} className="historial-linea">
                <p className="historial-que">
                  <strong>{c.codigo}{c.nombre ? ` ${c.nombre}` : ''}</strong>
                  {' · '}{x.borrada(fecha(c.borrado))}{c.quien ? ` ${x.por(c.quien)}` : ''}
                  <RecuperarCaja sitioId={c.id} texto={x.recuperar} idioma={idioma} />
                </p>
              </li>
            ))}
          </ul>
        )}
      </main>
    </>
  );
}
