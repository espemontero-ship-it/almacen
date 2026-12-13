import { notFound } from 'next/navigation';
import Cabecera from '../../components/Cabecera';
import NombreSitio from '../../components/NombreSitio';
import { idiomaActual } from '../../../lib/idioma';
import { textos } from '../../../lib/textos';
import { sesionActual } from '../../../lib/sesionActual';
import Link from 'next/link';
import CajaEditable from './CajaEditable';
import Papelera from './Papelera';
import Llenado from './Llenado';
import CambiarCodigo from './CambiarCodigo';
import { textosHistorial } from '../../../lib/textosHistorial';
const { listarEtiquetas, quitados, ultimaRevision, estadoRevision, siguienteNumero, numerosLibres } = require('../../../lib/edicion.cjs');

const LETRAS = ['P', 'C', 'O', 'M', 'L', 'D', 'A', 'U', 'R'];
const { obtenerSitio } = require('../../../lib/datos.cjs');
const { eventosActivos, asignadoPorContenido } = require('../../../lib/eventos.cjs');

export const dynamic = 'force-dynamic';

export default async function Sitio({ params }) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();
  const idioma = await idiomaActual();
  const sitio = await obtenerSitio(Number(id), idioma);
  if (!sitio) notFound();
  const lineas = sitio.contenido.length;
  const t = textos(idioma);
  const sesion = await sesionActual();
  const puedeEditar = Boolean(sesion && ['admin', 'editor'].includes(sesion.rol));
  const etiquetas = puedeEditar ? await listarEtiquetas(idioma) : [];
  const papelera = puedeEditar ? await quitados(sitio.id) : [];
  // Inventario compartido: lo que lleva marcado la caja (y quién), y si ha de entrar sola en modo inventario.
  const revisionInicial = puedeEditar
    ? { ...(await estadoRevision(sitio.id, { id: sesion.id, nombre: sesion.nombre })), yo: sesion.nombre ?? null }
    : null;
  // «Mandar a evento» (solo administración): eventos activos y lo ya asignado de cada fila de esta caja.
  const esAdmin = sesion?.rol === 'admin';
  const eventos = esAdmin ? await eventosActivos() : null;
  const asignado = esAdmin ? Object.fromEntries(await asignadoPorContenido(sitio.contenido.map(c => c.id))) : null;
  const th = textosHistorial(idioma);
  // Cambiar código (quien edita): lo mismo que en Crear caja, el siguiente número y los libres de cada tipo.
  let cambiarCodigo = null;
  if (puedeEditar) {
    const siguientes = {};
    const libres = {};
    for (const l of LETRAS) {
      siguientes[l] = await siguienteNumero(l);
      libres[l] = await numerosLibres(l);
    }
    cambiarCodigo = <CambiarCodigo sitioId={sitio.id} codigo={sitio.codigo || sitio.nombre} letraActual={sitio.letra} letras={LETRAS} siguientes={siguientes} libres={libres} idioma={idioma} />;
  }
  // Inventario: junto al título, cuándo se revisó la caja por última vez y quién.
  const revisada = await ultimaRevision(sitio.id);
  const en = idioma === 'en';
  const fecha = revisada
    ? new Intl.DateTimeFormat(en ? 'en-GB' : 'es-ES', { timeZone: 'Europe/Madrid', day: 'numeric', month: 'short' }).format(new Date(revisada.cuando))
    : null;
  const quien = revisada?.usuario_nombre ? (en ? ` by ${revisada.usuario_nombre}` : ` por ${revisada.usuario_nombre}`) : '';
  const textoRevision = revisada ? (en ? `Checked on ${fecha}${quien}` : `Revisada el ${fecha}${quien}`) : (en ? 'Not checked' : 'Sin revisar');
  // Móvil: lo mismo en una sola línea, abreviado (pedido por ella), encima de la lista.
  const infoCorta = [
    revisada ? (en ? `Checked ${fecha}` : `Revisada ${fecha}`) : (en ? 'Not checked' : 'Sin revisar'),
    revisada?.usuario_nombre || null,
    en ? `${lineas} items` : `${lineas} art.`,
    en ? `${sitio.unidades} units` : `${sitio.unidades} ud.`,
  ].filter(Boolean).join(' · ');
  return (
    <>
      <Cabecera volver idioma={idioma} />
      <main className="contenido reducido pagina-caja">
        <CajaEditable eventos={eventos} asignado={asignado} sitioId={sitio.id} contenido={sitio.contenido} etiquetas={etiquetas} idioma={idioma} soloVer={!puedeEditar} codigo={sitio.codigo || sitio.nombre} llenado={sitio.llenado} revisionInicial={revisionInicial}
          titulo={(
            <>
              <h1 className="sitio-titulo"><NombreSitio codigo={sitio.codigo} nombre={sitio.nombre} />{cambiarCodigo}</h1>
              <Llenado sitioId={sitio.id} llenado={sitio.llenado} idioma={idioma} soloVer={!puedeEditar} />
              <span className="revision-texto">{textoRevision}</span>
            </>
          )}
          resumen={`${t.nArticulos(lineas)} · ${t.nUnidades(sitio.unidades)}`}
          infoCorta={infoCorta} />
        {puedeEditar && <Papelera lineas={papelera} titulo={th.papelera} textoRecuperar={th.recuperar} idioma={idioma} />}
        <p className="enlace-historial">
          <Link href={`/historial?caja=${sitio.id}`} className="enlace-volver">{th.verHistorialCaja}</Link>
        </p>
      </main>
    </>
  );
}
