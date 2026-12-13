'use client';

import { Fragment, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { textos } from '../../../../lib/textos';
import { ordenarTallas } from '../../../../lib/tallas.cjs';
import { useOrden } from '../../../components/Ordenar';

// Preparar la lista de recogida (decidido por ella): la Lista del inicio entera, una fila por artículo y talla,
// con casilla, Cuántos y Zona. Al marcar, Cuántos se pone con todo lo que hay. La app reparte entre cajas
// empezando por la que más tiene y lo enseña en la fila («6 → L1 4 · L2 2»); con ▸ se cambia el reparto.
// Abajo: «N elegidos · Zona · Asignar».
const CLAVES = {
  articulo: g => `${g.nombre} ${g.ordenTalla}`,
  caja: g => g.textoCajas,
  total: g => g.total,
  disponibles: g => g.libre,
  estado: g => g.rotos,
  etiquetas: g => g.etiquetas.join(' · '),
};

// Un grupo = un artículo con una talla (o sin talla), con sus cajas de más a menos unidades.
function agrupar(filas) {
  const grupos = new Map();
  const tallasDe = new Map();
  for (const f of filas) {
    const clave = `${f.articulo_id}|${f.talla || ''}`;
    let g = grupos.get(clave);
    if (!g) {
      g = { clave, articuloId: f.articulo_id, nombre: f.nombre, talla: f.talla, foto_url: f.foto_url, etiquetas: f.etiquetas, total: 0, libre: 0, rotos: 0, cajas: [] };
      grupos.set(clave, g);
    }
    const libre = Math.max(0, f.cantidad - (f.asignado || 0)); // lo que queda sin asignar en los eventos activos
    g.total += f.cantidad;
    g.libre += libre;
    g.rotos += f.rotos;
    g.cajas.push({ fila: f.id, texto: f.codigo || f.sitio_nombre, cantidad: f.cantidad, libre, rotos: f.rotos });
    if (f.talla) tallasDe.set(f.articulo_id, [...(tallasDe.get(f.articulo_id) || []), f.talla]);
  }
  return [...grupos.values()].map(g => {
    const orden = ordenarTallas([...new Set(tallasDe.get(g.articuloId) || [])]);
    const cajas = [...g.cajas].sort((a, b) => b.libre - a.libre || b.cantidad - a.cantidad);
    return { ...g, cajas, ordenTalla: String(orden.indexOf(g.talla)).padStart(3, '0'), textoCajas: cajas.map(c => c.texto).sort((x, y) => x.localeCompare(y, 'es', { numeric: true, sensitivity: 'base' })).join(', ') };
  }).sort((x, y) => x.nombre.localeCompare(y.nombre, 'es', { sensitivity: 'base', ignorePunctuation: true }) || x.ordenTalla.localeCompare(y.ordenTalla));
}

// Reparto automático: de la caja con más unidades a la de menos.
function repartoAuto(g, cuantos) {
  let quedan = cuantos;
  const r = new Map();
  for (const c of g.cajas) {
    if (quedan <= 0) break;
    const n = Math.min(c.libre, quedan);
    if (n > 0) r.set(c.fila, n);
    quedan -= n;
  }
  return r;
}

function Img({ url, nombre }) {
  return url ? (
    <span className="esc-foto esc-foto-40"><img src={url} alt={nombre} loading="lazy" /></span>
  ) : (
    <span className="esc-foto esc-foto-vacia esc-foto-40" aria-hidden="true" />
  );
}

const X = {
  es: {
    titulo: n => `Preparar lista · ${n}`, volver: '‹ Volver al evento', cuantos: 'Cuántos', zona: 'Zona', sinZona: '—',
    elegidos: n => `${n} ${n === 1 ? 'elegido' : 'elegidos'}`, cancelar: 'Cancelar', asignar: 'Asignar', elegirTodos: 'Elegir todos',
    elegir: n => `Elegir ${n}`, ponerZona: 'Zona para los elegidos', faltaCuantos: 'Falta «Cuántos» en alguna fila elegida.',
    hecho: n => `${n} ${n === 1 ? 'línea asignada' : 'líneas asignadas'}.`, error: 'No se ha podido asignar.', sinZonas: 'Este evento no tiene zonas todavía.',
    deCaja: (n, c) => `${n} de ${c}`, disponibles: 'Disponibles', caja: 'Caja', cajaMin: 'caja',
  },
  en: {
    titulo: n => `Prepare list · ${n}`, volver: '‹ Back to the event', cuantos: 'How many', zona: 'Area', sinZona: '—',
    elegidos: n => `${n} chosen`, cancelar: 'Cancel', asignar: 'Assign', elegirTodos: 'Choose all',
    elegir: n => `Choose ${n}`, ponerZona: 'Area for the chosen', faltaCuantos: '“How many” is missing in a chosen row.',
    hecho: n => `${n} ${n === 1 ? 'line assigned' : 'lines assigned'}.`, error: 'Could not be assigned.', sinZonas: 'This event has no areas yet.',
    deCaja: (n, c) => `${n} from ${c}`, disponibles: 'Available', caja: 'Box', cajaMin: 'box',
  },
};

export default function PrepararLista({ evento, filas, idioma }) {
  const t = textos(idioma);
  const x = X[idioma === 'en' ? 'en' : 'es'];
  const router = useRouter();
  const [etiqueta, setEtiqueta] = useState('');
  const [estado, setEstado] = useState('');
  const [conFoto, setConFoto] = useState(false);
  const [abiertos, setAbiertos] = useState(() => new Set());
  const [elegidos, setElegidos] = useState(() => new Set()); // claves de grupo
  // clave → { cuantos: texto, zona, manual: Map(fila → n) | null }
  const [valores, setValores] = useState(() => new Map());
  const [aviso, setAviso] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  const todos = useMemo(() => agrupar(filas), [filas]);
  const etiquetas = useMemo(() => [...new Set(filas.flatMap(f => f.etiquetas))].sort((a, b) => a.localeCompare(b, 'es', { sensitivity: 'base' })), [filas]);
  const grupos = useMemo(() => todos.filter(g => {
    if (etiqueta && !g.etiquetas.includes(etiqueta)) return false;
    if (estado === 'roto' && !(g.rotos > 0)) return false;
    if (estado === 'bueno' && !(g.rotos < g.total)) return false;
    if (conFoto && !g.foto_url) return false;
    return true;
  }), [todos, etiqueta, estado, conFoto]);
  const { ordenados, titulo } = useOrden(grupos, CLAVES);

  const estadoTexto = g => (g.rotos > 0 ? t.buenasRotas(g.total - g.rotos, g.rotos) : t.bueno);
  const valor = g => valores.get(g.clave) || { cuantos: '', zona: '', manual: null };
  const reparto = g => {
    const v = valor(g);
    if (v.manual) return v.manual;
    const n = Number(v.cuantos);
    return Number.isInteger(n) && n > 0 ? repartoAuto(g, Math.min(n, g.libre)) : new Map();
  };
  const poner = (g, cambios) => setValores(p => { const m = new Map(p); m.set(g.clave, { ...(p.get(g.clave) || { cuantos: '', zona: '', manual: null }), ...cambios }); return m; });

  function marcar(todosLista, si) {
    const lista = todosLista.filter(g => g.libre > 0);
    setElegidos(p => { const n = new Set(p); lista.forEach(g => (si ? n.add(g.clave) : n.delete(g.clave))); return n; });
    if (si) {
      setValores(p => {
        const m = new Map(p);
        lista.forEach(g => { const v = p.get(g.clave) || { cuantos: '', zona: '', manual: null }; if (!v.cuantos) m.set(g.clave, { ...v, cuantos: String(g.libre), manual: null }); });
        return m;
      });
    }
  }
  const todosElegidos = ordenados.some(g => g.libre > 0) && ordenados.every(g => g.libre === 0 || elegidos.has(g.clave));

  function abrir(clave) {
    setAbiertos(p => { const n = new Set(p); if (n.has(clave)) n.delete(clave); else n.add(clave); return n; });
  }

  function cambiarDeCaja(g, fila, texto) {
    const actual = new Map(reparto(g));
    const n = Math.max(0, Math.min(Number(texto) || 0, g.cajas.find(c => c.fila === fila).libre));
    actual.set(fila, n);
    const suma = [...actual.values()].reduce((a, b) => a + b, 0);
    poner(g, { manual: actual, cuantos: String(suma) });
    if (suma > 0) setElegidos(p => new Set(p).add(g.clave));
  }

  function ponerZonaElegidos(zona) {
    setValores(p => {
      const m = new Map(p);
      elegidos.forEach(c => m.set(c, { ...(p.get(c) || { cuantos: '', zona: '', manual: null }), zona }));
      return m;
    });
  }

  async function asignar() {
    setError('');
    setAviso('');
    const elegidosGrupos = todos.filter(g => elegidos.has(g.clave));
    const lineas = [];
    for (const g of elegidosGrupos) {
      const r = reparto(g);
      const suma = [...r.values()].reduce((a, b) => a + b, 0);
      if (suma < 1) { setError(x.faltaCuantos); return; }
      // Cada caja puede ir a su propia zona (pedido por ella); si no se elige, va a la zona del artículo.
      const zonasCaja = valor(g).zonasCaja || {};
      for (const [fila, n] of r) {
        const z = zonasCaja[fila] || valor(g).zona;
        if (n > 0) lineas.push({ contenidoId: fila, cantidad: n, zonaId: z ? Number(z) : null });
      }
    }
    setEnviando(true);
    try {
      const resp = await fetch('/api/eventos', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ accion: 'asignar', eventoId: evento.id, lineas }) });
      const d = await resp.json().catch(() => ({}));
      if (!resp.ok) throw new Error(d.error || '');
      setAviso(x.hecho(d.asignadas));
      setElegidos(new Set());
      setValores(new Map());
      router.refresh();
    } catch (err) {
      setError(err.message || x.error);
    } finally {
      setEnviando(false);
    }
  }

  const nombreDe = g => (g.talla ? `${g.nombre} · ${g.talla}` : g.nombre);

  return (
    <div className="esc">
      <main className="esc-main">
        <p className="pl-volver"><Link href={`/eventos/${evento.id}`} className="enlace-volver">{x.volver}</Link></p>
        <h1 className="sitio-titulo">{x.titulo(evento.nombre)}</h1>
        {evento.zonas.length === 0 && <p className="aviso">{x.sinZonas}</p>}
        <div className="esc-filtros">
          <label>
            {t.etiqueta}
            <select value={etiqueta} onChange={e => setEtiqueta(e.target.value)}>
              <option value="">{t.todas}</option>
              {etiquetas.map(e => <option key={e} value={e}>{e}</option>)}
            </select>
          </label>
          <label>
            {t.estado}
            <select value={estado} onChange={e => setEstado(e.target.value)}>
              <option value="">{t.todos}</option>
              <option value="bueno">{t.bueno}</option>
              <option value="roto">{t.roto}</option>
            </select>
          </label>
          <label className="esc-tick">
            <input type="checkbox" checked={conFoto} onChange={e => setConFoto(e.target.checked)} />
            {t.conFoto}
          </label>
          <span className="esc-contador">{t.nArticulos(new Set(grupos.map(g => g.articuloId)).size)}</span>
        </div>
        {aviso && <p className="aviso">{aviso}</p>}
        <table className="esc-tabla esc-lista-B pl-tabla">
          <thead>
            <tr>
              <th className="esc-c-foto"><input type="checkbox" className="cx-mover-casilla" aria-label={x.elegirTodos} checked={todosElegidos} onChange={e => marcar(ordenados, e.target.checked)} /></th>
              <th>{titulo('articulo', t.articulo)}</th>
              <th>{titulo('caja', x.caja)}</th>
              <th className="esc-num">{titulo('total', t.total)}</th>
              <th className="esc-num">{titulo('disponibles', x.disponibles)}</th>
              <th className="esc-num">{x.cuantos}</th>
              <th>{x.zona}</th>
              <th>{titulo('estado', t.estado)}</th>
              <th>{titulo('etiquetas', t.etiquetas)}</th>
            </tr>
          </thead>
          <tbody>
            {ordenados.map(g => {
              const varias = g.cajas.length > 1;
              const abierto = abiertos.has(g.clave);
              const elegido = elegidos.has(g.clave);
              const v = valor(g);
              const r = reparto(g);
              return (
                <Fragment key={g.clave}>
                  <tr className={varias ? 'esc-fila-desplegable' : undefined} onClick={varias ? () => abrir(g.clave) : undefined}>
                    <td className="esc-c-foto" onClick={e => e.stopPropagation()}>
                      <span className="pl-casilla-foto">
                        <input type="checkbox" className="cx-mover-casilla" aria-label={x.elegir(nombreDe(g))} checked={elegido} disabled={g.libre === 0} onChange={e => marcar([g], e.target.checked)} />
                        <Img url={g.foto_url} nombre={g.nombre} />
                      </span>
                    </td>
                    <td>
                      <span className="esc-flecha">{varias ? (abierto ? '▾' : '▸') : ''}</span>
                      <span className="esc-nombre">{g.nombre}</span>
                      {g.talla && <span className="esc-sub">{t.talla} {g.talla}</span>}
                    </td>
                    <td className="esc-gris">{g.textoCajas}</td>
                    <td className="esc-num"><strong>{g.total}</strong></td>
                    <td className="esc-num">{g.libre}</td>
                    <td className="esc-num" onClick={e => e.stopPropagation()}>
                      <input type="number" inputMode="numeric" min={1} max={g.libre} disabled={g.libre === 0} className="pl-cuantos" aria-label={`${x.cuantos} ${nombreDe(g)}`}
                        value={v.cuantos}
                        onChange={e => { const n = Math.min(Number(e.target.value) || 0, g.libre); poner(g, { cuantos: e.target.value === '' ? '' : String(n), manual: null }); if (Number(e.target.value) > 0) setElegidos(p => new Set(p).add(g.clave)); }} />
                    </td>
                    <td onClick={e => e.stopPropagation()}>
                      <select className="pl-zona" aria-label={`${x.zona} ${nombreDe(g)}`} value={v.zona} onChange={e => poner(g, { zona: e.target.value })}>
                        <option value="">{x.sinZona}</option>
                        {evento.zonas.map(z => <option key={z.id} value={z.id}>{z.nombre}</option>)}
                      </select>
                    </td>
                    <td className={g.rotos > 0 ? 'estado-roto' : 'esc-gris'}>{estadoTexto(g)}</td>
                    <td className="esc-gris">{g.etiquetas.join(' · ')}</td>
                  </tr>
                  {varias && abierto && g.cajas.map(c => (
                    <tr key={c.fila} className="pl-subfila">
                      <td className="esc-c-foto" />
                      <td className="pl-subnombre">{g.nombre}{g.talla ? ` · ${t.talla} ${g.talla}` : ''} · {x.cajaMin} {c.texto}</td>
                      <td>{c.texto}</td>
                      <td className="esc-num">{c.cantidad}</td>
                      <td className="esc-num">{c.libre}</td>
                      <td className="esc-num">
                        <input type="number" inputMode="numeric" min={0} max={c.libre} disabled={c.libre === 0} className="pl-cuantos" aria-label={x.deCaja(x.cuantos, c.texto)}
                          value={r.get(c.fila) || ''} onChange={e => cambiarDeCaja(g, c.fila, e.target.value)} />
                      </td>
                      <td>
                        <select className="pl-zona" aria-label={x.deCaja(x.zona, c.texto)} disabled={c.libre === 0}
                          value={(v.zonasCaja || {})[c.fila] || ''} onChange={e => poner(g, { zonasCaja: { ...(v.zonasCaja || {}), [c.fila]: e.target.value } })}>
                          <option value="">{x.sinZona}</option>
                          {evento.zonas.map(z => <option key={z.id} value={z.id}>{z.nombre}</option>)}
                        </select>
                      </td>
                      <td className={c.rotos > 0 ? 'estado-roto' : 'esc-gris'}>{c.rotos > 0 ? t.rotos(c.rotos) : ''}</td>
                      <td />
                    </tr>
                  ))}
                </Fragment>
              );
            })}
          </tbody>
        </table>
        {elegidos.size > 0 && (
          <div className="mover-barra cx-acciones-barra">
            <div className="mover-barra-fila">
              <span className="mover-barra-cuantos">{x.elegidos(elegidos.size)}</span>
              <button type="button" className="boton-secundario" onClick={() => setElegidos(new Set())}>{x.cancelar}</button>
            </div>
            <div className="mover-barra-fila">
              <select aria-label={x.ponerZona} defaultValue="" onChange={e => ponerZonaElegidos(e.target.value)}>
                <option value="">{x.zona}…</option>
                {evento.zonas.map(z => <option key={z.id} value={z.id}>{z.nombre}</option>)}
              </select>
              <button type="button" className="boton-principal" onClick={asignar} disabled={enviando}>{x.asignar}</button>
            </div>
            {error && <p className="error">{error}</p>}
          </div>
        )}
      </main>
    </div>
  );
}
