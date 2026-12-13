import Cabecera from '../components/Cabecera';
import ListaEventos from './ListaEventos';
import { idiomaActual } from '../../lib/idioma';
import { sesionActual } from '../../lib/sesionActual';
const { listarEventos, eventosBorrados } = require('../../lib/eventos.cjs');

export const dynamic = 'force-dynamic';

// Lista de eventos: la ve todo el mundo; administración crea, renombra, cambia el estado, borra y toca las zonas.
export default async function Eventos() {
  const idioma = await idiomaActual();
  const sesion = await sesionActual();
  const esAdmin = sesion?.rol === 'admin';
  const eventos = await listarEventos();
  const borrados = esAdmin ? await eventosBorrados() : [];
  return (
    <>
      <Cabecera volver idioma={idioma} />
      <div className="esc">
        <main className="esc-main">
          <ListaEventos eventos={eventos} borrados={borrados} idioma={idioma} esAdmin={esAdmin} />
        </main>
      </div>
    </>
  );
}
