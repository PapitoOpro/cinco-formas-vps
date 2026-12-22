// Formas de acorde móveis (raiz na 6ª ou na 5ª corda). Sem DOM, testável no Node.
import { OPEN, md, place, notes } from "./escala.js";
import { Q } from "./bases.js";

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

// Casas que a escala ocupa na posição atual da mão (a faixa dourada do braço).
export function regiao(casa, key, mode) {
  const maj = mode === "M" ? key : md(key + 3),
    { i, p } = place(maj, casa),
    fs = notes(i, p, key, mode).map((n) => n.f);
  return { lo: Math.min(...fs), hi: Math.max(...fs) };
}

// Todas as formas de 4 notas do acorde (uma por nota, em 4 cordas vizinhas) cujas
// casas ficam dentro da região. Ordem: baixo na raiz primeiro, depois da mais grave.
export function formasNaRegiao(r, q, lo, hi) {
  const tons = Q[q].map((x) => md(r + x)),
    out = [];
  for (let s = 0; s <= 2; s++) {
    const cand = [0, 1, 2, 3].map((k) => {
      const l = [];
      for (let f = Math.max(lo, 0); f <= hi; f++)
        if (tons.includes(md(OPEN[s + k] + f))) l.push(f);
      return l;
    });
    const rec = (k, acc) => {
      if (k === 4) {
        const pcs = acc.map((f, j) => md(OPEN[s + j] + f));
        if (new Set(pcs).size === 4) {
          const cordas = [null, null, null, null, null, null];
          acc.forEach((f, j) => (cordas[s + j] = f));
          out.push({ cordas, r, baixoRaiz: pcs[0] === md(r), s });
        }
        return;
      }
      for (const f of cand[k]) rec(k + 1, [...acc, f]);
    };
    rec(0, []);
  }
  return out.sort(
    (a, b) =>
      b.baixoRaiz - a.baixoRaiz ||
      a.s - b.s ||
      Math.min(...a.cordas.filter((x) => x !== null)) -
        Math.min(...b.cordas.filter((x) => x !== null)),
  );
}

// A forma que o acompanhamento toca: a primeira da região (ou a mais próxima da mão).
export const formaDaRegiao = (r, q, casa, key, mode) => {
  const { lo, hi } = regiao(casa, key, mode);
  return formasNaRegiao(r, q, lo, hi)[0] || forma(r, q, casa);
};

// Notas MIDI da forma, da mais grave para a mais aguda.
export const midis = (fm) =>
  fm.cordas.flatMap((c, i) => (c === null ? [] : [OPEN[i] + c]));

const ehRaiz = (fm, i, c) =>
  fm.r === undefined ? i === fm.raiz : md(OPEN[i] + c) === md(fm.r);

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
      o += `<circle cx="${x}" cy="${Y(c)}" r="3.6" class="${ehRaiz(fm, i, c) ? "rz" : "pt"}" fill="${ehRaiz(fm, i, c) ? "#ffb020" : "#fbf3e8"}"/>`;
  });
  return `<svg class="cx" viewBox="0 0 64 74" aria-hidden="true">${o}</svg>`;
}
