'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useOrden } from '../../components/Ordenar';

const T = {
  es: {
    estado: 'Estado', activo: 'Activo', antiguo: 'Antiguo', zona: 'Zona', sinZonas: 'Sin zonas.',
    anadirZona: 'Añadir zona', nombreZona: 'Nombre de la zona', cambiarNombre: 'Cambiar el nombre', cambiarZona: n => `Cambiar el nombre de ${n}`,
    nombreEvento: 'Nombre del evento', guardar: 'Guardar', cancelar: 'Cancelar', borrarEvento: 'Borrar evento',
    confirmarBorrar: n => `¿Borrar «${n}»? Se podrá recuperar durante 30 días.`, si: 'Sí', no: 'No',
    quitar: 'Quitar', quitarZona: 'Quitar la zona', confirmarQuitar: n => `¿Quitar la zona «${n}»?`, error: 'No se ha podido guardar.',
    preparar: 'Preparar lista', cargado: 'Cargado', articulo: 'Artículo', cuantos: 'Cuántos', caja: 'Caja', nada: 'Nada asignado todavía.', sinZonaTitulo: 'Sin zona',
    confirmarQuitarLinea: n => `¿Quitar «${n}» de la lista?`,
  },
  en: {
    estado: 'Status', activo: 'Active', antiguo: 'Old', zona: 'Area', sinZonas: 'No areas.',
    anadirZona: 'Add area', nombreZona: 'Area name', cambiarNombre: 'Rename', cambiarZona: n => `Rename ${n}`,
    nombreEvento: 'Event name', guardar: 'Save', cancelar: 'Cancel', borrarEvento: 'Delete event',
    confirmarBorrar: n => `Delete “${n}”? It can be restored for 30 days.`, si: 'Yes', no: 'No',
    quitar: 'Remove', quitarZona: 'Remove the area', confirmarQuitar: n => `Remove the area “${n}”?`, error: 'Could not be saved.',
    preparar: 'Prepare list', cargado: 'Loaded', articulo: 'Item', cuantos: 'How many', caja: 'Box', nada: 'Nothing assigned yet.', sinZonaTitulo: 'No area',
    confirmarQuitarLinea: n => `Remove “${n}” from the list?`,
  },
};

const CLAVES = { zona: z => z.nombre };
// Lista de cada zona: se ordena por Artículo o por Caja pulsando el título (pedido por ella).
const CLAVES_LINEAS = { articulo: l => `${l.nombre} ${l.talla || ''}`, caja: l => l.codigo || l.sitio_nombre || '' };
function OrdenLineas({ ls, children }) {
  const { ordenados, titulo } = useOrden(ls, CLAVES_LINEAS);
  return children(ordenados, titulo);
}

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

// Ventana con un nombre (como la de cambiar el código de una caja): Guardar / Cancelar.
function VentanaNombre({ titulo, etiqueta, inicial, x, alGuardar, alCerrar }) {
  const [valor, setValor] = useState(inicial);
  const [error, setError] = useState('');
  async function guardar(ev) {
    ev.preventDefault();
    if (!valor.trim()) return;
    setError('');
    try { await alGuardar(valor); alCerrar(); } catch (err) { setError(err.message || x.error); }
  }
  return (
    <div className="dialogo-fondo" role="dialog" aria-modal="true">
      <form className="dialogo formulario cambiar-codigo" onSubmit={guardar}>
        <p>{titulo}</p>
        <label>
          {etiqueta}
          <input value={valor} onChange={e => setValor(e.target.value)} required autoFocus />
        </label>
        {error && <p className="error">{error}</p>}
        <div className="revision-botones">
          <button type="submit" className="boton-principal">{x.guardar}</button>
          <button type="button" className="boton-secundario" onClick={alCerrar}>{x.cancelar}</button>
        </div>
      </form>
    </div>
  );
}

// Pregunta Sí / No antes de borrar o quitar, como en la caja.
function Confirmar({ texto, x, alSi, alNo }) {
  return (
    <div className="dialogo-fondo" role="dialog" aria-modal="true">
      <div className="dialogo">
        <p>{texto}</p>
        <div className="revision-botones">
          <button type="button" className="boton-principal" onClick={alSi}>{x.si}</button>
          <button type="button" className="boton-secundario" onClick={alNo}>{x.no}</button>
        </div>
      </div>
    </div>
  );
}

export default function PantallaEvento({ evento, lineas = [], idioma, esAdmin, puedeCargar }) {
  const x = T[idioma === 'en' ? 'en' : 'es'];
  const router = useRouter();
  const [error, setError] = useState('');
  const [ventana, setVentana] = useState(null); // { tipo: 'nombre' | 'anadir' | 'zona' | 'borrar' | 'quitar', zona }
  const zonas = useMemo(() => evento.zonas, [evento.zonas]);
  const { ordenados, titulo } = useOrden(zonas, CLAVES);
  const cerrar = () => setVentana(null);

  async function accion(cuerpo) {
    setError('');
    try { await enviar(cuerpo); router.refresh(); } catch (err) { setError(err.message || x.error); }
  }

  // Lista de recogida: un bloque por zona (título con ✎ y ✕) y, dentro, una tabla como la de la caja:
  // Artículo · Cuántos · Caja · ✕. Lo asignado sin zona va al final, en «Sin zona».
  const bloques = [...ordenados.map(z => ({ zona: z, lineas: lineas.filter(l => l.zona_id === z.id) }))];
  const sinZona = lineas.filter(l => !l.zona_id || !zonas.some(z => z.id === l.zona_id));
  if (sinZona.length) bloques.push({ zona: null, lineas: sinZona });
  const tablaLineas = lista => (
    <OrdenLineas ls={lista}>{(ls, titulo) => (
    <table className="esc-tabla esc-lista-B cx-tabla-caja ev-tabla-lineas">
      <thead>
        <tr>
          <th className="ev-c-cargado">{x.cargado}</th>
          <th>{titulo('articulo', x.articulo)}</th>
          <th className="esc-num">{x.cuantos}</th>
          <th>{titulo('caja', x.caja)}</th>
          <th className="cx-td-aspa" />
        </tr>
      </thead>
      <tbody>
        {ls.map(l => (
          <tr key={l.id} className={l.recogido ? 'ev-fila-cargada' : undefined}>
            <td className="ev-c-cargado">
              <input type="checkbox" className="cx-mover-casilla" aria-label={`${x.cargado}: ${l.nombre}`} checked={l.recogido} disabled={!puedeCargar}
                onChange={e => accion({ accion: 'cargado', id: l.id, si: e.target.checked })} />
              {/* Foto para que quien carga sepa qué busca (pedido por ella). */}
              {l.foto_url ? (
                <span className="esc-foto esc-foto-40"><img src={l.foto_url} alt={l.nombre} loading="lazy" /></span>
              ) : (
                <span className="esc-foto esc-foto-vacia esc-foto-40" aria-hidden="true" />
              )}
            </td>
            <td><span className="esc-flecha" /><span className="esc-nombre">{l.nombre}</span>{l.talla && <span className="esc-sub">{l.talla}</span>}</td>
            <td className="esc-num">{l.cantidad}</td>
            <td>{l.sitio_id ? <Link href={`/sitio/${l.sitio_id}`} className="enlace-caja">{l.codigo || l.sitio_nombre}</Link> : ''}</td>
            <td className="cx-td-aspa">
              {esAdmin && !l.recogido && <button type="button" className="inv-aspa" aria-label={`${x.quitar}: ${l.nombre}`} title={x.quitar} onClick={() => setVentana({ tipo: 'quitarLinea', linea: l })}>✕</button>}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
    )}</OrdenLineas>
  );

  return (
    <>
      <div className="cx-barra-caja cab-barra cab-op2 ev-barra">
        <span className="cab-linea cab-izq">
          <h1 className="sitio-titulo">
            {/* La última palabra va pegada al ✎, para que el lápiz no se quede solo en otra línea en el móvil */}
            <span>
            {evento.nombre.split(' ').slice(0, -1).join(' ')}{evento.nombre.includes(' ') ? ' ' : ''}
            <span className="ev-nombre-final">
              {evento.nombre.split(' ').slice(-1)[0]}
              {esAdmin && <button type="button" className="cx-editar-codigo" aria-label={x.cambiarNombre} title={x.cambiarNombre} onClick={() => setVentana({ tipo: 'nombre' })}>✎</button>}
            </span>
            </span>
          </h1>
          {esAdmin ? (
            <div className="esc llenado">
              <span className="esc-filtros llenado-selector">
                <select aria-label={x.estado} value={evento.estado} onChange={e => accion({ accion: 'estado', id: evento.id, estado: e.target.value })}>
                  <option value="activo">{x.activo}</option>
                  <option value="antiguo">{x.antiguo}</option>
                </select>
              </span>
            </div>
          ) : (
            <span className="llenado-texto">{x[evento.estado]}</span>
          )}
        </span>
        {esAdmin && <button type="button" className="boton-secundario" onClick={() => setVentana({ tipo: 'anadir' })}>{x.anadirZona}</button>}
        {esAdmin && <Link href={`/eventos/${evento.id}/preparar`} className="boton-secundario">{x.preparar}</Link>}
        {esAdmin && <span className="cx-borrar-caja"><button type="button" className="boton-secundario" onClick={() => setVentana({ tipo: 'borrar' })}>{x.borrarEvento}</button></span>}
      </div>
      {error && <p className="error cx-leyenda-caja">{error}</p>}
      {zonas.length === 0 && <p className="aviso cx-leyenda-caja">{x.sinZonas}</p>}
      {bloques.map(({ zona, lineas: ls }) => (
        <section key={zona ? zona.id : 'sin'} className="ev-bloque-zona">
          <h2 className="inv-apartado ev-zona-titulo">
            {zona ? zona.nombre : x.sinZonaTitulo}
            {zona && esAdmin && <button type="button" className="cx-editar-codigo" aria-label={x.cambiarZona(zona.nombre)} title={x.cambiarNombre} onClick={() => setVentana({ tipo: 'zona', zona })}>✎</button>}
            {zona && esAdmin && <button type="button" className="inv-aspa ev-quitar-zona" aria-label={`${x.quitar}: ${zona.nombre}`} title={x.quitarZona} onClick={() => setVentana({ tipo: 'quitar', zona })}>✕</button>}
          </h2>
          {ls.length === 0 ? <p className="esc-gris ev-nada">{x.nada}</p> : <div className="esc cx-tabla-envoltura">{tablaLineas(ls)}</div>}
        </section>
      ))}
      {ventana?.tipo === 'nombre' && (
        <VentanaNombre titulo={x.cambiarNombre} etiqueta={x.nombreEvento} inicial={evento.nombre} x={x} alCerrar={cerrar}
          alGuardar={async nombre => { await enviar({ accion: 'renombrarEvento', id: evento.id, nombre }); router.refresh(); }} />
      )}
      {ventana?.tipo === 'anadir' && (
        <VentanaNombre titulo={x.anadirZona} etiqueta={x.nombreZona} inicial="" x={x} alCerrar={cerrar}
          alGuardar={async nombre => { await enviar({ accion: 'crearZona', eventoId: evento.id, nombre }); router.refresh(); }} />
      )}
      {ventana?.tipo === 'zona' && (
        <VentanaNombre titulo={x.cambiarZona(ventana.zona.nombre)} etiqueta={x.nombreZona} inicial={ventana.zona.nombre} x={x} alCerrar={cerrar}
          alGuardar={async nombre => { await enviar({ accion: 'renombrarZona', id: ventana.zona.id, nombre }); router.refresh(); }} />
      )}
      {ventana?.tipo === 'quitar' && (
        <Confirmar texto={x.confirmarQuitar(ventana.zona.nombre)} x={x} alNo={cerrar}
          alSi={async () => { const id = ventana.zona.id; cerrar(); await accion({ accion: 'quitarZona', id }); }} />
      )}
      {ventana?.tipo === 'quitarLinea' && (
        <Confirmar texto={x.confirmarQuitarLinea(ventana.linea.nombre)} x={x} alNo={cerrar}
          alSi={async () => { const id = ventana.linea.id; cerrar(); await accion({ accion: 'quitarLinea', id }); }} />
      )}
      {ventana?.tipo === 'borrar' && (
        <Confirmar texto={x.confirmarBorrar(evento.nombre)} x={x} alNo={cerrar}
          alSi={async () => {
            cerrar();
            setError('');
            try { await enviar({ accion: 'borrarEvento', id: evento.id }); router.push('/eventos'); } catch (err) { setError(err.message || x.error); }
          }} />
      )}
    </>
  );
}
