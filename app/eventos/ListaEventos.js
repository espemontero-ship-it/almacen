'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useOrden } from '../components/Ordenar';

// Tabla como la de Cajas (pedido por ella): Evento · Estado · (Borrar), con títulos que ordenan.
const CLAVES = { evento: e => e.nombre, estado: e => e.estado };

const T = {
  es: {
    titulo: 'Eventos', evento: 'Evento', estado: 'Estado', activos: 'Activos', antiguos: 'Antiguos', todos: 'Todos', buscar: 'Buscar',
    activo: 'Activo', antiguo: 'Antiguo', nombreNuevo: 'Nombre del evento', crear: '+ Crear evento', crearTitulo: 'Crear evento', guardar: 'Crear', cancelar: 'Cancelar', borrar: 'Borrar',
    confirmarBorrar: n => `¿Borrar «${n}»? Se podrá recuperar durante 30 días.`, si: 'Sí, borrar', no: 'No',
    zonas: 'Zonas', sinZonas: 'Sin zonas', zonaNueva: 'Nueva zona', anadirZona: '+ Zona', quitar: 'Quitar',
    vacio: 'No hay eventos.', borrados: 'Borrados (últimos 30 días)', recuperar: 'Recuperar',
    abrir: n => `Ver zonas de ${n}`, error: 'No se ha podido guardar.',
  },
  en: {
    titulo: 'Events', evento: 'Event', estado: 'Status', activos: 'Active', antiguos: 'Old', todos: 'All', buscar: 'Search',
    activo: 'Active', antiguo: 'Old', nombreNuevo: 'Event name', crear: '+ New event', crearTitulo: 'New event', guardar: 'Create', cancelar: 'Cancel', borrar: 'Delete',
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

// Fila como las de Cajas: nombre (al pulsarlo se despliegan las zonas debajo; doble clic lo cambia),
// Estado en un desplegable como el de Llenado, y el aspa ✕ para borrar, con confirmación.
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
      <span
        role="button"
        tabIndex={0}
        className="lista-cajas-nombre ev-abrir"
        aria-expanded={abierto}
        aria-label={x.abrir(e.nombre)}
        onClick={() => setAbierto(!abierto)}
        onKeyDown={ev => { if (ev.target === ev.currentTarget && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); setAbierto(!abierto); } }}
      >
        <DobleClic valor={e.nombre} puedeEditar={esAdmin} className="ev-nombre" onGuardar={nombre => accion({ accion: 'renombrarEvento', id: e.id, nombre })} />
      </span>
      {esAdmin ? (
        <>
          <span>
            <div className="esc llenado">
              <span className="esc-filtros llenado-selector">
                <select aria-label={x.estado} value={e.estado} onChange={ev => accion({ accion: 'estado', id: e.id, estado: ev.target.value })}>
                  <option value="activo">{x.activo}</option>
                  <option value="antiguo">{x.antiguo}</option>
                </select>
              </span>
            </div>
          </span>
          <span><button type="button" className="inv-aspa" aria-label={x.borrar} title={x.borrar} onClick={() => setConfirmar(true)}>✕</button></span>
        </>
      ) : (
        <span className="lista-cajas-llenado">{x[e.estado]}</span>
      )}
      {abierto && (
        <div className="ev-zonas">
          {e.zonas.length === 0 && <p className="lista-cajas-llenado">{x.sinZonas}</p>}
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
              className="esc esc-filtros cajas-filtros"
              onSubmit={async ev => {
                ev.preventDefault();
                if (!zonaNueva.trim()) return;
                await accion({ accion: 'crearZona', eventoId: e.id, nombre: zonaNueva });
                setZonaNueva('');
              }}
            >
              <input className="cajas-fecha" value={zonaNueva} onChange={ev => setZonaNueva(ev.target.value)} placeholder={x.zonaNueva} aria-label={x.zonaNueva} />
              <button type="submit" className="boton-secundario cajas-boton-borradas">{x.anadirZona}</button>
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
  const [creando, setCreando] = useState(false);
  const [error, setError] = useState('');
  const alCambiar = () => router.refresh();

  const limpio = busqueda.trim().toLowerCase();
  const filtrados = useMemo(() => eventos.filter(e => (estado === 'todos' || e.estado === estado) && (!limpio || e.nombre.toLowerCase().includes(limpio))), [eventos, estado, limpio]);
  const { ordenados: visibles, titulo } = useOrden(filtrados, CLAVES);

  async function crear(ev) {
    ev.preventDefault();
    if (!nuevo.trim()) return;
    setError('');
    try { await enviar({ accion: 'crearEvento', nombre: nuevo }); setNuevo(''); setCreando(false); alCambiar(); } catch (err) { setError(err.message || x.error); }
  }

  return (
    <>
      <div className="esc esc-filtros cajas-filtros">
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
          <input className="cajas-fecha ev-buscar" type="search" value={busqueda} onChange={e => setBusqueda(e.target.value)} />
        </label>
        {esAdmin && <button type="button" className="boton-secundario cajas-boton-borradas" onClick={() => { setNuevo(''); setError(''); setCreando(true); }}>{x.crear}</button>}
      </div>
      {creando && (
        <div className="dialogo-fondo" role="dialog" aria-modal="true">
          <form className="dialogo formulario cambiar-codigo" onSubmit={crear}>
            <p>{x.crearTitulo}</p>
            <label>
              {x.nombreNuevo}
              <input value={nuevo} onChange={e => setNuevo(e.target.value)} required autoFocus />
            </label>
            {error && <p className="error">{error}</p>}
            <div className="revision-botones">
              <button type="submit" className="boton-principal">{x.guardar}</button>
              <button type="button" className="boton-secundario" onClick={() => setCreando(false)}>{x.cancelar}</button>
            </div>
          </form>
        </div>
      )}
      {error && !creando && <p className="error">{error}</p>}
      <ul className={esAdmin ? 'lista-cajas cajas-tabla cajas-tabla-edicion ev-lista ev-tabla' : 'lista-cajas cajas-tabla ev-lista ev-tabla'}>
        <li className="cajas-cab">
          <span>{titulo('evento', x.evento)}</span>
          <span>{titulo('estado', x.estado)}</span>
          {esAdmin && <span />}
        </li>
        {visibles.map(e => <Evento key={e.id} e={e} x={x} esAdmin={esAdmin} alCambiar={alCambiar} setError={setError} />)}
      </ul>
      {visibles.length === 0 && <p className="aviso">{x.vacio}</p>}
      {esAdmin && borrados.length > 0 && (
        <section className="ev-borrados">
          <h2 className="ev-titulo">{x.borrados}</h2>
          <ul className="lista-cajas cajas-tabla ev-lista ev-tabla">
            {borrados.map(b => (
              <li key={b.id} className="lista-cajas-fila ev-fila">
                <span className="lista-cajas-nombre ev-nombre">{b.nombre}</span>
                <span>
                  <button type="button" className="boton-secundario historial-recuperar" onClick={async () => { setError(''); try { await enviar({ accion: 'recuperarEvento', id: b.id }); alCambiar(); } catch (err) { setError(err.message || x.error); } }}>
                    {x.recuperar}
                  </button>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
