'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useOrden } from '../../components/Ordenar';

const T = {
  es: {
    estado: 'Estado', activo: 'Activo', antiguo: 'Antiguo', zona: 'Zona', sinZonas: 'Sin zonas.',
    anadirZona: 'Añadir zona', nombreZona: 'Nombre de la zona', cambiarNombre: 'Cambiar el nombre', cambiarZona: n => `Cambiar el nombre de ${n}`,
    nombreEvento: 'Nombre del evento', guardar: 'Guardar', cancelar: 'Cancelar', borrarEvento: 'Borrar evento',
    confirmarBorrar: n => `¿Borrar «${n}»? Se podrá recuperar durante 30 días.`, si: 'Sí', no: 'No',
    quitar: 'Quitar', confirmarQuitar: n => `¿Quitar la zona «${n}»?`, error: 'No se ha podido guardar.',
  },
  en: {
    estado: 'Status', activo: 'Active', antiguo: 'Old', zona: 'Area', sinZonas: 'No areas.',
    anadirZona: 'Add area', nombreZona: 'Area name', cambiarNombre: 'Rename', cambiarZona: n => `Rename ${n}`,
    nombreEvento: 'Event name', guardar: 'Save', cancelar: 'Cancel', borrarEvento: 'Delete event',
    confirmarBorrar: n => `Delete “${n}”? It can be restored for 30 days.`, si: 'Yes', no: 'No',
    quitar: 'Remove', confirmarQuitar: n => `Remove the area “${n}”?`, error: 'Could not be saved.',
  },
};

const CLAVES = { zona: z => z.nombre };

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

export default function PantallaEvento({ evento, idioma, esAdmin }) {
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

  const fila = z => (
    <tr key={z.id}>
      <td className="esc-c-foto" />
      <td>
        <span className="esc-flecha" />
        <span className="esc-nombre">{z.nombre}</span>
        {esAdmin && <button type="button" className="cx-editar-codigo" aria-label={x.cambiarZona(z.nombre)} title={x.cambiarNombre} onClick={() => setVentana({ tipo: 'zona', zona: z })}>✎</button>}
      </td>
      <td className="cx-td-aspa">
        {esAdmin && <button type="button" className="inv-aspa" aria-label={`${x.quitar}: ${z.nombre}`} title={x.quitar} onClick={() => setVentana({ tipo: 'quitar', zona: z })}>✕</button>}
      </td>
    </tr>
  );
  const tabla = (parte, k) => (
    <table key={k} className="esc-tabla esc-lista-B cx-tabla-caja ev-tabla-zonas">
      <thead>
        <tr>
          <th className="esc-c-foto" />
          <th>{titulo('zona', x.zona)}</th>
          <th className="cx-td-aspa" />
        </tr>
      </thead>
      <tbody>{parte.map(fila)}</tbody>
    </table>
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
        {esAdmin && <span className="cx-borrar-caja"><button type="button" className="boton-secundario" onClick={() => setVentana({ tipo: 'borrar' })}>{x.borrarEvento}</button></span>}
      </div>
      {error && <p className="error cx-leyenda-caja">{error}</p>}
      {ordenados.length === 0 ? (
        <p className="aviso cx-leyenda-caja">{x.sinZonas}</p>
      ) : (
        <div className="esc cx-tabla-envoltura">
          <div className="solo-escritorio cx-tabla-dos">
            {[ordenados.filter((_, k) => k % 2 === 0), ordenados.filter((_, k) => k % 2 === 1)].filter(p => p.length).map(tabla)}
          </div>
          <div className="solo-movil">{tabla(ordenados, 'movil')}</div>
        </div>
      )}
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
