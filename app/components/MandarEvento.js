'use client';

import { useState } from 'react';

// «Mandar a evento» (pedido por ella), desde una caja o desde la ficha de un artículo: se elige evento y zona,
// cuántos de cada fila (no más de lo disponible) y si va «Ya cargado» (decidido por ella: se elige cada vez).
// Ya cargado = sale de la caja en el momento; si no, queda en la lista de la zona sin cargar.
// filas: [{ contenidoId, texto, disponible, cuantos }]
const X = {
  es: {
    titulo: 'Mandar a evento', evento: 'Evento', zona: 'Zona', sinZona: '—', cuantos: 'Cuántos', disponibles: n => `${n} ${n === 1 ? 'disponible' : 'disponibles'}`,
    yaCargado: 'Ya cargado (sale de la caja ahora)', mandar: 'Mandar', cancelar: 'Cancelar', sinEventos: 'No hay eventos activos.',
    falta: 'Pon cuántos en alguna fila.', error: 'No se ha podido mandar.',
    hecho: (n, ev, c) => `${n} ${n === 1 ? 'línea mandada' : 'líneas mandadas'} a «${ev}»${c ? (n === 1 ? ', ya cargada' : ', ya cargadas') : ''}.`,
  },
  en: {
    titulo: 'Send to event', evento: 'Event', zona: 'Area', sinZona: '—', cuantos: 'How many', disponibles: n => `${n} available`,
    yaCargado: 'Already loaded (leaves the box now)', mandar: 'Send', cancelar: 'Cancel', sinEventos: 'There are no active events.',
    falta: 'Fill in how many in some row.', error: 'Could not be sent.',
    hecho: (n, ev, c) => `${n} ${n === 1 ? 'line sent' : 'lines sent'} to “${ev}”${c ? ', already loaded' : ''}.`,
  },
};

export default function MandarEvento({ filas, eventos, idioma, alCerrar, alHecho }) {
  const x = X[idioma === 'en' ? 'en' : 'es'];
  const [eventoId, setEventoId] = useState(eventos[0] ? String(eventos[0].id) : '');
  const [zonaId, setZonaId] = useState('');
  const [cuantos, setCuantos] = useState(() => Object.fromEntries(filas.map(f => [f.contenidoId, f.cuantos ?? ''])));
  const [cargado, setCargado] = useState(false);
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);
  const evento = eventos.find(e => String(e.id) === eventoId);

  async function mandar(e) {
    e.preventDefault();
    setError('');
    const lineas = filas
      .map(f => ({ contenidoId: f.contenidoId, cantidad: Number(cuantos[f.contenidoId]) || 0, zonaId: zonaId ? Number(zonaId) : null }))
      .filter(l => l.cantidad > 0);
    if (!lineas.length) { setError(x.falta); return; }
    setEnviando(true);
    try {
      const r = await fetch('/api/eventos', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ accion: 'asignar', eventoId: Number(eventoId), lineas, cargado }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || '');
      alHecho(x.hecho(d.asignadas, evento.nombre, cargado));
    } catch (err) {
      setError(err.message || x.error);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="dialogo-fondo" role="dialog" aria-modal="true">
      <form className="dialogo formulario cambiar-codigo me-dialogo" onSubmit={mandar}>
        <p>{x.titulo}</p>
        {eventos.length === 0 ? (
          <p className="aviso">{x.sinEventos}</p>
        ) : (
          <>
            <label>
              {x.evento}
              <select value={eventoId} onChange={e => { setEventoId(e.target.value); setZonaId(''); }}>
                {eventos.map(ev => <option key={ev.id} value={ev.id}>{ev.nombre}</option>)}
              </select>
            </label>
            <label>
              {x.zona}
              <select value={zonaId} onChange={e => setZonaId(e.target.value)}>
                <option value="">{x.sinZona}</option>
                {(evento?.zonas || []).map(z => <option key={z.id} value={z.id}>{z.nombre}</option>)}
              </select>
            </label>
            <table className="me-filas">
              <tbody>
                {filas.map(f => (
                  <tr key={f.contenidoId}>
                    <td>{f.texto}<span className="me-gris">{x.disponibles(f.disponible)}</span></td>
                    <td>
                      <input type="number" inputMode="numeric" min={0} max={f.disponible} disabled={f.disponible === 0} className="pl-cuantos" aria-label={`${x.cuantos} ${f.texto}`}
                        value={cuantos[f.contenidoId]}
                        onChange={e => setCuantos(c => ({ ...c, [f.contenidoId]: e.target.value === '' ? '' : String(Math.min(Math.max(0, Number(e.target.value) || 0), f.disponible)) }))} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <label className="esc-tick me-cargado">
              <input type="checkbox" checked={cargado} onChange={e => setCargado(e.target.checked)} />
              {x.yaCargado}
            </label>
          </>
        )}
        {error && <p className="error">{error}</p>}
        <div className="revision-botones">
          {eventos.length > 0 && <button type="submit" className="boton-principal" disabled={enviando}>{x.mandar}</button>}
          <button type="button" className="boton-secundario" onClick={alCerrar}>{x.cancelar}</button>
        </div>
      </form>
    </div>
  );
}
