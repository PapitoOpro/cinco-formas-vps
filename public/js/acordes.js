// Formas de acorde móveis (raiz na 6ª ou na 5ª corda). Sem DOM, testável no Node.
import { OPEN, md } from "./escala.js";

// Deslocamento de casa em relação à raiz, da 6ª para a 1ª corda; null = abafada.
const MOLDES = {
  maj7: { 0: [0, null, 1, 1, 0, null], 1: [null, 0, 2, 1, 2, null] },
  m7: { 0: [0, null, 0, 0, 0, null], 1: [null, 0, 2, 0, 1, null] },
  7: { 0: [0, null, 0, 1, 0, null], 1: [null, 0, -1, 0, -2, null] },
  "m7♭5": { 0: [0, null, 0, 0, -1, null], 1: [null, 0, 1, 0, 1, null] },
};

// Escolhe o molde e a oitava mais perto da casa da mão. Devolve
// { cordas: [casa|null ×6], raiz: índice da corda da raiz } ou null.
export function forma(r, q, casa) {
  let melhor = null;
  for (const corda of [0, 1]) {
    const f0 = md(r - OPEN[corda]);
    for (const f of [f0, f0 + 12]) {
      const cordas = MOLDES[q][corda].map((o) => (o === null ? null : f + o));
      const usadas = cordas.filter((x) => x !== null);
      if (Math.min(...usadas) < 0 || Math.max(...usadas) > 15) continue;
      const centro = usadas.reduce((s, x) => s + x, 0) / usadas.length,
        custo = Math.abs(centro - casa);
      if (!melhor || custo < melhor.custo)
        melhor = { cordas, raiz: corda, custo };
    }
  }
  return melhor && { cordas: melhor.cordas, raiz: melhor.raiz };
}

// Notas MIDI da forma, da mais grave para a mais aguda.
export const midis = (fm) =>
  fm.cordas.flatMap((c, i) => (c === null ? [] : [OPEN[i] + c]));

// Desenho SVG da caixinha do acorde (cordas verticais, 5 casas).
export function diagrama(fm) {
  const usadas = fm.cordas.filter((c) => c !== null && c > 0),
    ini = usadas.length && Math.min(...usadas) > 1 ? Math.min(...usadas) : 1,
    X = (i) => 12 + i * 7.6, // 6ª corda à esquerda, 1ª à direita
    Y = (c) => 16 + (c - ini + 0.5) * 11;
  let o = "";
  for (let i = 0; i < 6; i++)
    o += `<line x1="${X(i)}" x2="${X(i)}" y1="16" y2="71" stroke="rgba(255,255,255,.45)" stroke-width="1"/>`;
  for (let c = 0; c <= 5; c++)
    o += `<line x1="${X(0)}" x2="${X(5)}" y1="${16 + c * 11}" y2="${16 + c * 11}" stroke="rgba(255,255,255,${c === 0 && ini === 1 ? 0.9 : 0.3})" stroke-width="${c === 0 && ini === 1 ? 2.4 : 1}"/>`;
  if (ini > 1)
    o += `<text x="2" y="${Y(ini) + 3}" font-size="8" fill="#a89686">${ini}</text>`;
  fm.cordas.forEach((c, i) => {
    const x = X(i);
    if (c === null)
      o += `<text x="${x}" y="11" text-anchor="middle" font-size="9" fill="#a89686">×</text>`;
    else if (c === 0)
      o += `<circle cx="${x}" cy="8" r="2.6" fill="none" stroke="#a89686" stroke-width="1"/>`;
    else
      o += `<circle cx="${x}" cy="${Y(c)}" r="3.6" class="${i === fm.raiz ? "rz" : "pt"}" fill="${i === fm.raiz ? "#ffb020" : "#fbf3e8"}"/>`;
  });
  return `<svg class="cx" viewBox="0 0 64 74" aria-hidden="true">${o}</svg>`;
}
