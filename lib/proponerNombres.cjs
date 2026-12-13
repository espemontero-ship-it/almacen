const { clave } = require('./claveIA.cjs');
const Anthropic = require('@anthropic-ai/sdk').default;

// "Proponer con IA" al crear un artículo: nombre en inglés y sinónimos propuestos (la persona elige cuáles guarda).
const MODELO = 'claude-sonnet-5-5';

const SISTEMA = `Ayudas a catalogar el almacén de una asociación que organiza juegos de rol en vivo (larp): atrezo, vestuario, iluminación, cocina, oficina, colchones, armas de juguete o de látex, maquillaje, botiquín.
Recibes el nombre en español de un artículo nuevo. Devuelve:
- "en": su nombre en inglés, natural y breve.
- "sinonimos": otros nombres con los que alguien podría buscar exactamente ese mismo objeto, en español y en inglés.
Reglas:
- El nombre en español es el que se usa normalmente en España.
- Solo equivalentes exactos del mismo objeto: nada más general (categorías como "iluminación" o "mueble"), nada más concreto, nada parecido pero distinto.
- Sin marcas.
- Conserva tal cual tallas, medidas, números y códigos (XL, 10m, 20W, T.44).
- No repitas el nombre en español ni "en", ni variantes que solo cambien singular y plural o mayúsculas.
- Si no hay equivalentes exactos, deja "sinonimos" vacío.`;

// Al revés (pedido por ella): si solo se escribe el nombre en inglés, la IA propone el nombre en español.
const SISTEMA_DESDE_EN = SISTEMA
  .replace('Recibes el nombre en español de un artículo nuevo. Devuelve:\n- "en": su nombre en inglés, natural y breve.', 'Recibes el nombre en inglés de un artículo nuevo. Devuelve:\n- "es": su nombre en español, el que se usa normalmente en España, natural y breve.')
  .replace('No repitas el nombre en español ni "en"', 'No repitas el nombre en inglés ni "es"');

const ESQUEMA_DESDE_EN = {
  type: 'object',
  properties: {
    es: { type: 'string' },
    sinonimos: { type: 'array', items: { type: 'string' } },
  },
  required: ['es', 'sinonimos'],
  additionalProperties: false,
};

const ESQUEMA = {
  type: 'object',
  properties: {
    en: { type: 'string' },
    sinonimos: { type: 'array', items: { type: 'string' } },
  },
  required: ['en', 'sinonimos'],
  additionalProperties: false,
};


const limpiar = s => String(s || '').replace(/\s+/g, ' ').trim();
const igual = s => limpiar(s).toLowerCase();

// Con el nombre en español propone el inglés; si el español está vacío y hay inglés, propone el español.
async function proponerNombres(es, { cliente, en: enDado } = {}) {
  const desdeEn = !limpiar(es) && Boolean(limpiar(enDado));
  const nombre = desdeEn ? limpiar(enDado) : limpiar(es);
  if (!nombre) throw new Error('Falta el nombre.');
  let anthropic = cliente;
  if (!anthropic) {
    const k = clave();
    if (!k) throw new Error('La IA no tiene clave en este servidor.');
    anthropic = new Anthropic({ apiKey: k });
  }
  let respuesta;
  try {
    respuesta = await anthropic.beta.messages.create({
      model: MODELO,
      max_tokens: 2000,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      system: desdeEn ? SISTEMA_DESDE_EN : SISTEMA,
      output_config: { effort: 'low', format: { type: 'json_schema', schema: desdeEn ? ESQUEMA_DESDE_EN : ESQUEMA } },
      messages: [{ role: 'user', content: nombre }],
    });
  } catch (error) {
    if (error instanceof Anthropic.RateLimitError) throw new Error('La IA está ocupada. Prueba en un momento.');
    if (error instanceof Anthropic.AuthenticationError) throw new Error('La clave de la IA no es válida.');
    throw new Error('La IA no ha respondido. Prueba otra vez.');
  }
  if (respuesta.stop_reason === 'refusal') throw new Error('La IA no ha querido proponer nada para este nombre.');
  const texto = respuesta.content.filter(b => b.type === 'text').map(b => b.text).join('');
  let datos;
  try {
    datos = JSON.parse(texto);
  } catch {
    throw new Error('La IA no ha respondido bien. Prueba otra vez.');
  }
  const otro = limpiar(desdeEn ? datos.es : datos.en) || nombre;
  const en = desdeEn ? nombre : otro;
  const vistos = new Set([igual(nombre), igual(otro)]);
  const sinonimos = [];
  for (const s of datos.sinonimos || []) {
    const t = limpiar(s);
    if (!t || vistos.has(igual(t))) continue;
    vistos.add(igual(t));
    sinonimos.push(t);
  }
  return desdeEn ? { es: otro, en, sinonimos } : { en, sinonimos };
}

module.exports = { proponerNombres, MODELO };
