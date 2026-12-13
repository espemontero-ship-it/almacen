'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { textos } from '../../../lib/textos';

const T = {
  es: { boton: 'Cambiar código', titulo: c => `Cambiar el código de ${c}`, letra: 'Tipo de caja', numero: 'Número', libres: 'Números libres:', guardar: 'Guardar', cancelar: 'Cancelar', error: 'No se ha podido cambiar.' },
  en: { boton: 'Change code', titulo: c => `Change the code of ${c}`, letra: 'Box type', numero: 'Number', libres: 'Free numbers:', guardar: 'Save', cancelar: 'Cancel', error: 'Could not be changed.' },
};

// Lápiz ✎ junto al nombre de la caja (pedido por ella, en lugar del botón "Cambiar código"). Cambiar el código de la caja (quien edita), con la misma lógica que "Crear caja": tipo, número (propone el
// siguiente libre de ese tipo) y los números libres para tocar uno. No deja poner el código de otra caja; si es el de
// una caja borrada, esa pasa a llamarse "borrada<código>-<día><mes>".
export default function CambiarCodigo({ sitioId, codigo, letraActual, letras, siguientes, libres = {}, idioma }) {
  const t = textos(idioma);
  const x = T[idioma === 'en' ? 'en' : 'es'];
  const router = useRouter();
  const inicial = letras.includes(letraActual) ? letraActual : letras[0];
  const [abierto, setAbierto] = useState(false);
  const [letra, setLetra] = useState(inicial);
  const [numero, setNumero] = useState(siguientes[inicial]);
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  function abrir() {
    setLetra(inicial);
    setNumero(siguientes[inicial]);
    setError('');
    setAbierto(true);
  }

  async function guardar(evento) {
    evento.preventDefault();
    setError('');
    setEnviando(true);
    try {
      const r = await fetch('/api/editar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accion: 'cambiarCodigo', sitioId, letra, numero }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || x.error);
      setAbierto(false);
      router.refresh();
    } catch (err) {
      setError(err.message || x.error);
    }
    setEnviando(false);
  }

  return (
    <>
      <button type="button" className="cx-editar-codigo" aria-label={x.boton} title={x.boton} onClick={abrir}>✎</button>
      {abierto && (
        <div className="dialogo-fondo" role="dialog" aria-modal="true">
          <form className="dialogo formulario cambiar-codigo" onSubmit={guardar}>
            <p>{x.titulo(codigo)}</p>
            <label>
              {x.letra}
              <select value={letra} onChange={e => { setLetra(e.target.value); setNumero(siguientes[e.target.value]); }}>
                {letras.map(l => <option key={l} value={l}>{t.tipos[l]}</option>)}
              </select>
            </label>
            <label>
              {x.numero}
              <input type="number" inputMode="numeric" min={1} value={numero} onChange={e => setNumero(e.target.value)} required />
            </label>
            {(libres[letra] || []).length > 0 && (
              <div className="numeros-libres">
                <span className="esc-gris">{x.libres}</span>
                {libres[letra].map(n => (
                  <button key={n} type="button" className={String(numero) === String(n) ? 'numero-libre numero-libre-elegido' : 'numero-libre'} onClick={() => setNumero(n)}>
                    {letra}{n}
                  </button>
                ))}
              </div>
            )}
            <p className="codigo">{letra}{numero}</p>
            {error && <p className="error">{error}</p>}
            <div className="revision-botones">
              <button type="submit" className="boton-principal" disabled={enviando}>{x.guardar}</button>
              <button type="button" className="boton-secundario" onClick={() => setAbierto(false)}>{x.cancelar}</button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
