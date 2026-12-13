'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useOrden } from '../components/Ordenar';

// Tabla como la de Cajas (pedido por ella): Evento · Estado · (Borrar), con títulos que ordenan.
const CLAVES = { evento: e => e.nombre, estado: e => e.estado };

const T = {
  es: {
    titulo: 'Eventos', evento: 'Evento', estado: 'Estado', activos: 'Activos', antiguos: 'Antiguos', todos: 'Todos', buscar: 'Buscar',
    activo: 'Activo', antiguo: 'Antiguo', nombreNuevo: 'Nombre del evento', crear: '+ Crear evento', borrar: 'Borrar',
    confirmarBorrar: n => `¿Borrar «${n}»? Se podrá recuperar durante 30 días.`, si: 'Sí, borrar', no: 'No',
    zonas: 'Zonas', sinZonas: 'Sin zonas', zonaNueva: 'Nueva zona', anadirZona: '+ Zona', quitar: 'Quitar',
    vacio: 'No hay eventos.', borrados: 'Borrados (últimos 30 días)', recuperar: 'Recuperar',
    abrir: n => `Ver zonas de ${n}`, error: 'No se ha podido guardar.',
  },
  en: {
    titulo: 'Events', evento: 'Event', estado: 'Status', activos: 'Active', antiguos: 'Old', todos: 'All', buscar: 'Search',
    activo: 'Active', antiguo: 'Old', nombreNuevo: 'Event name', crear: '+ New event', borrar: 'Delete',
    confirmarBorrar: n => `Delete “${n}”? It can be restored for 30 days.`, si: 'Yes, delete', no: 'No',
    zonas: 'Areas', sinZonas: 'No areas', zonaNueva: 'New area', anadirZona: '+ Area', quitar: 'Remove',
    vacio: 'No events.', borrados: 'Deleted (last 30 days)', recuperar: 'Restore',
    abrir: n => `Show areas of ${n}`, error: 'Could not be saved.',
  },
};

async function enviar(cuerpo) {
  const r = await fetch('/api/eventos', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(cuerpo),
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || '');
  return d;
}

// Texto que se cambia con doble clic (o doble toque): se escribe encima; Enter o salir guarda, Esc cancela.
function DobleClic({ valor, puedeEditar, onGuardar, className }) {
  const [editando, setEditando] = useState(false);
  const caja = useRef(null);
  const hecho = useRef(false);

  useEffect(() => {
    if (!editando || !caja.current) return;
    const el = caja.current;
    el.focus();
    const rango = document.createRange();
    rango.selectNodeContents(el);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(rango);
  }, [editando]);

  if (!puedeEditar || !editando) {
    return (
      <span className={className} onDoubleClick={puedeEditar ? () => { hecho.current = false; setEditando(true); } : undefined}>
        {valor}
      </span>
    );
  }
  function terminar(guardar) {
    if (hecho.current) return;
    hecho.current = true;
    const nuevo = (caja.current?.textContent || '').replace(/\s+/g, ' ').trim();
    setEditando(false);
    if (guardar && nuevo && nuevo !== valor) onGuardar(nuevo);
  }
  return (
    <span
      ref={caja}
      className={`${className || ''} nombre-editando`}
      contentEditable
      suppressContentEditableWarning
      onBlur={() => terminar(true)}
      onKeyDown={e => {
        if (e.key === 'Enter') { e.preventDefault(); terminar(true); }
        if (e.key === 'Escape') { e.preventDefault(); terminar(false); }
      }}
    >
      {valor}
    </span>
  );
}

function Evento({ e, x, esAdmin, alCambiar, setError }) {
  const [abierto, setAbierto] = useState(false);
  const [confirmar, setConfirmar] = useState(false);
  const [zonaNueva, setZonaNueva] = useState('');

  const accion = async cuerpo => {
    setError('');
    try { await enviar(cuerpo); alCambiar(); } catch (err) { setError(err.message || x.error); }
  };

  return (
    <li className="lista-cajas-fila ev-fila">
      <span className="ev-celda-nombre">
        <button type="button" className="ev-flecha" aria-expanded={abierto} aria-label={x.abrir(e.nombre)} onClick={() => setAbierto(!abierto)}>
          {abierto ? '▾' : '▸'}
        </button>
        <DobleClic valor={e.nombre} puedeEditar={esAdmin} className="ev-nombre" onGuardar={nombre => accion({ accion: 'renombrarEvento', id: e.id, nombre })} />
      </span>
      {esAdmin ? (
        <span className="esc ev-estado">
          <span className="esc-vistas" role="group" aria-label={x.estado}>
            {['activo', 'antiguo'].map(v => (
              <button key={v} type="button" aria-pressed={e.estado === v} className={e.estado === v ? 'esc-vista-activa' : ''} onClick={() => e.estado !== v && accion({ accion: 'estado', id: e.id, estado: v })}>
                {x[v]}
              </button>
            ))}
          </span>
        </span>
      ) : (
        <span className="ev-gris">{x[e.estado]}</span>
      )}
      {esAdmin && <span><button type="button" className="cx-quitar ev-borrar" onClick={() => setConfirmar(true)}>{x.borrar}</button></span>}
      {abierto && (
        <div className="ev-zonas">
          {e.zonas.length === 0 && <p className="ev-gris">{x.sinZonas}</p>}
          {e.zonas.length > 0 && (
            <ul className="ev-zonas-lista">
              {e.zonas.map(z => (
                <li key={z.id} className="ev-zona">
                  <DobleClic valor={z.nombre} puedeEditar={esAdmin} className="ev-zona-nombre" onGuardar={nombre => accion({ accion: 'renombrarZona', id: z.id, nombre })} />
                  {esAdmin && <button type="button" className="cx-quitar" onClick={() => accion({ accion: 'quitarZona', id: z.id })}>{x.quitar}</button>}
                </li>
              ))}
            </ul>
          )}
          {esAdmin && (
            <form
              className="esc ev-form"
              onSubmit={async ev => {
                ev.preventDefault();
                if (!zonaNueva.trim()) return;
                await accion({ accion: 'crearZona', eventoId: e.id, nombre: zonaNueva });
                setZonaNueva('');
              }}
            >
              <input className="ev-campo" value={zonaNueva} onChange={ev => setZonaNueva(ev.target.value)} placeholder={x.zonaNueva} aria-label={x.zonaNueva} />
              <button type="submit" className="ev-boton">{x.anadirZona}</button>
            </form>
          )}
        </div>
      )}
      {confirmar && (
        <div className="dialogo-fondo" role="dialog" aria-modal="true">
          <div className="dialogo">
            <p>{x.confirmarBorrar(e.nombre)}</p>
            <div className="revision-botones">
              <button type="button" className="boton-principal" onClick={async () => { setConfirmar(false); await accion({ accion: 'borrarEvento', id: e.id }); }}>{x.si}</button>
              <button type="button" className="boton-secundario" onClick={() => setConfirmar(false)}>{x.no}</button>
            </div>
          </div>
        </div>
      )}
    </li>
  );
}

export default function ListaEventos({ eventos, borrados, idioma, esAdmin }) {
  const x = T[idioma === 'en' ? 'en' : 'es'];
  const router = useRouter();
  const [estado, setEstado] = useState('activo');
  const [busqueda, setBusqueda] = useState('');
  const [nuevo, setNuevo] = useState('');
  const [error, setError] = useState('');
  const alCambiar = () => router.refresh();

  const limpio = busqueda.trim().toLowerCase();
  const filtrados = useMemo(() => eventos.filter(e => (estado === 'todos' || e.estado === estado) && (!limpio || e.nombre.toLowerCase().includes(limpio))), [eventos, estado, limpio]);
  const { ordenados: visibles, titulo } = useOrden(filtrados, CLAVES);

  async function crear(ev) {
    ev.preventDefault();
    if (!nuevo.trim()) return;
    setError('');
    try { await enviar({ accion: 'crearEvento', nombre: nuevo }); setNuevo(''); alCambiar(); } catch (err) { setError(err.message || x.error); }
  }

  return (
    <div className="ev">
      <h1 className="sitio-titulo">{x.titulo}</h1>
      <div className="esc">
        <div className="esc-filtros ev-filtros">
          <label>
            {x.estado}
            <select value={estado} onChange={e => setEstado(e.target.value)}>
              <option value="activo">{x.activos}</option>
              <option value="antiguo">{x.antiguos}</option>
              <option value="todos">{x.todos}</option>
            </select>
          </label>
          <label>
            {x.buscar}
            <input className="ev-campo" type="search" value={busqueda} onChange={e => setBusqueda(e.target.value)} />
          </label>
        </div>
      </div>
      {esAdmin && (
        <form className="esc ev-form" onSubmit={crear}>
          <input className="ev-campo" value={nuevo} onChange={e => setNuevo(e.target.value)} placeholder={x.nombreNuevo} aria-label={x.nombreNuevo} />
          <button type="submit" className="ev-boton">{x.crear}</button>
        </form>
      )}
      {error && <p className="error">{error}</p>}
      {visibles.length === 0 ? (
        <p className="aviso">{x.vacio}</p>
      ) : (
        <ul className={`lista-cajas cajas-tabla ev-lista ev-tabla${esAdmin ? '' : ' ev-tabla-consulta'}`}>
          <li className="cajas-cab">
            <span className="ev-cab-nombre">{titulo('evento', x.evento)}</span>
            <span>{titulo('estado', x.estado)}</span>
            {esAdmin && <span />}
          </li>
          {visibles.map(e => <Evento key={e.id} e={e} x={x} esAdmin={esAdmin} alCambiar={alCambiar} setError={setError} />)}
        </ul>
      )}
      {esAdmin && borrados.length > 0 && (
        <section className="ev-borrados">
          <h2 className="ev-titulo">{x.borrados}</h2>
          <ul className="ev-lista">
            {borrados.map(b => (
              <li key={b.id} className="ev-fila">
                <div className="ev-fila-cab">
                  <span className="ev-nombre">{b.nombre}</span>
                  <button type="button" className="cx-quitar" onClick={async () => { setError(''); try { await enviar({ accion: 'recuperarEvento', id: b.id }); alCambiar(); } catch (err) { setError(err.message || x.error); } }}>
                    {x.recuperar}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
