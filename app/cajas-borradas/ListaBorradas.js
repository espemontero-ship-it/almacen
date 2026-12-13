'use client';

import { useMemo } from 'react';
import RecuperarCaja from '../components/RecuperarCaja';
import { useOrden } from '../components/Ordenar';

const CLAVES = {
  caja: c => c.codigo || c.nombre,
  articulos: c => c.articulos,
  unidades: c => c.unidades,
  borrada: c => new Date(c.borrado).getTime(),
  quien: c => c.quien,
};

const T = {
  es: { caja: 'Caja', articulos: 'Artículos', unidades: 'Unidades', articulosCorto: 'Art.', unidadesCorto: 'Ud.', borrada: 'Borrada el', quien: 'Por', recuperar: 'Recuperar' },
  en: { caja: 'Box', articulos: 'Items', unidades: 'Units', articulosCorto: 'Items', unidadesCorto: 'Units', borrada: 'Deleted on', quien: 'By', recuperar: 'Restore' },
};

// Cajas borradas como la tabla de Cajas (pedido por ella): Caja · Artículos · Unidades · Borrada el · Por · Recuperar,
// con títulos que ordenan. Sin tocar nada, la borrada más reciente arriba.
export default function ListaBorradas({ cajas, idioma }) {
  const x = T[idioma === 'en' ? 'en' : 'es'];
  const lista = useMemo(() => cajas, [cajas]);
  const { ordenados, titulo } = useOrden(lista, CLAVES);
  const dia = f => new Intl.DateTimeFormat(idioma === 'en' ? 'en-GB' : 'es-ES', { timeZone: 'Europe/Madrid', day: 'numeric', month: 'short', year: '2-digit' }).format(new Date(f));
  return (
    <ul className="lista-cajas cajas-tabla cajas-tabla-borradas">
      <li className="cajas-cab">
        <span>{titulo('caja', x.caja)}</span>
        <span className="cajas-num">{titulo('articulos', <><span className="solo-escritorio-linea">{x.articulos}</span><span className="solo-movil-linea">{x.articulosCorto}</span></>)}</span>
        <span className="cajas-num">{titulo('unidades', <><span className="solo-escritorio-linea">{x.unidades}</span><span className="solo-movil-linea">{x.unidadesCorto}</span></>)}</span>
        <span>{titulo('borrada', x.borrada)}</span>
        <span>{titulo('quien', x.quien)}</span>
        <span />
      </li>
      {ordenados.map(c => (
        <li key={c.id} className="lista-cajas-fila">
          <span className="lista-cajas-nombre">
            <strong>{c.codigo || c.nombre}</strong>
            {c.codigo && c.nombre ? ` ${c.nombre}` : ''}
          </span>
          <span className="cajas-num">{c.articulos}</span>
          <span className="cajas-num">{c.unidades}</span>
          <span>{dia(c.borrado)}</span>
          <span className="borradas-quien">{c.quien || ''}</span>
          <span><RecuperarCaja sitioId={c.id} texto={x.recuperar} idioma={idioma} /></span>
        </li>
      ))}
    </ul>
  );
}
