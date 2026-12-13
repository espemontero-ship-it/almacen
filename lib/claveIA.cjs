const fs = require('fs');
const path = require('path');

// Clave de la IA: en la web viene de Vercel; en este ordenador está en .env.ia (no se sube).
function clave() {
  if (process.env.ANTHROPIC_API_KEY) return process.env.ANTHROPIC_API_KEY;
  try {
    const linea = fs.readFileSync(path.join(process.cwd(), '.env.ia'), 'utf8').split(/\r?\n/).find(l => l.startsWith('ANTHROPIC_API_KEY='));
    return linea ? linea.slice('ANTHROPIC_API_KEY='.length).trim() : '';
  } catch {
    return '';
  }
}

module.exports = { clave };
