const Anthropic = require('@anthropic-ai/sdk').default;
const { MODELO } = require('./proponerNombres.cjs');
const { clave } = require('./claveIA.cjs');

// «Reconocer con IA» (pedido por ella): al crear un artículo con foto, la IA mira la foto y propone
// 2 o 3 opciones de qué puede ser, con nombre en español e inglés. Si no lo reconoce, no inventa.
const SISTEMA = `Ayudas a catalogar el almacén de una asociación que organiza juegos de rol en vivo (larp): atrezo, vestuario, iluminación, cocina, oficina, colchones, armas de juguete o de látex, maquillaje, botiquín.
Recibes la foto de un objeto del almacén que alguien no sabe qué es. Devuelve en "opciones" de 1 a 3 posibilidades de qué objeto es, de la más probable a la menos, cada una con:
- "es": su nombre en español, el que se usa normalmente en España, natural y breve.
- "en": su nombre en inglés, natural y breve.
Reglas:
- Nombra el objeto, no la categoría ("Foco PAR LED", no "iluminación").
- Sin marcas, aunque se lean en la foto.
- Si se leen tallas, medidas o potencias claras (XL, 10 m, 20 W), inclúyelas tal cual.
- Si no sabes qué es, deja "opciones" vacío. No inventes.`;

const ESQUEMA = {
  type: 'object',
  properties: {
    opciones: {
      type: 'array',
      items: {
        type: 'object',
        properties: { es: { type: 'string' }, en: { type: 'string' } },
        required: ['es', 'en'],
        additionalProperties: false,
      },
    },
  },
  required: ['opciones'],
  additionalProperties: false,
};

const limpiar = s => String(s || '').replace(/\s+/g, ' ').trim();

async function reconocerFoto(base64, { cliente, tipo = 'image/jpeg' } = {}) {
  const datos = String(base64 || '').replace(/^data:[^,]*,/, '');
  if (!datos) throw new Error('Falta la foto.');
  if (datos.length > 4_000_000) throw new Error('La foto es demasiado grande.');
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
      system: SISTEMA,
      output_config: { effort: 'low', format: { type: 'json_schema', schema: ESQUEMA } },
      messages: [{
        role: 'user',
        content: [
          { type: 'image', source: { type: 'base64', media_type: tipo, data: datos } },
          { type: 'text', text: '¿Qué es este objeto?' },
        ],
      }],
    });
  } catch (error) {
    if (error instanceof Anthropic.RateLimitError) throw new Error('La IA está ocupada. Prueba en un momento.');
    if (error instanceof Anthropic.AuthenticationError) throw new Error('La clave de la IA no es válida.');
    throw new Error('La IA no ha respondido. Prueba otra vez.');
  }
  if (respuesta.stop_reason === 'refusal') throw new Error('La IA no ha querido mirar esta foto.');
  const texto = respuesta.content.filter(b => b.type === 'text').map(b => b.text).join('');
  let r;
  try {
    r = JSON.parse(texto);
  } catch {
    throw new Error('La IA no ha respondido bien. Prueba otra vez.');
  }
  const vistos = new Set();
  const opciones = [];
  for (const o of r.opciones || []) {
    const es = limpiar(o.es);
    const en = limpiar(o.en);
    if (!es || vistos.has(es.toLowerCase())) continue;
    vistos.add(es.toLowerCase());
    opciones.push({ es, en: en || es });
    if (opciones.length === 3) break;
  }
  return { opciones };
}

module.exports = { reconocerFoto };
