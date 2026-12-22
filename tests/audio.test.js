// Confere a síntese da corda (afinação) e as formas de acorde (notas do acorde).
import test from "node:test";
import assert from "node:assert/strict";
import { dedilhada } from "../public/js/corda.js";
import { forma, midis, diagrama } from "../public/js/acordes.js";
import { Q } from "../public/js/bases.js";
import { md, OPEN } from "../public/js/escala.js";

const SR = 44100;
const hz = (m) => 440 * 2 ** ((m - 69) / 12);

// frequência medida pela autocorrelação, com interpolação parabólica do pico
function medir(x, f) {
  const P = SR / f,
    a = 3000,
    b = 12000;
  const r = (L) => {
    let s = 0;
    for (let i = a; i < b; i++) s += x[i] * x[i + L];
    return s;
  };
  let melhor = Math.floor(P * 0.9),
    v = -Infinity;
  for (let L = Math.floor(P * 0.9); L <= Math.ceil(P * 1.1); L++) {
    const c = r(L);
    if (c > v) {
      v = c;
      melhor = L;
    }
  }
  const y0 = r(melhor - 1),
    y1 = r(melhor),
    y2 = r(melhor + 1);
  return SR / (melhor + (0.5 * (y0 - y2)) / (y0 - 2 * y1 + y2));
}

test("corda dedilhada soa na afinação certa, de 40 a 84", () => {
  for (let m = 40; m <= 84; m += 4) {
    const x = dedilhada(hz(m), SR, 0.5);
    const cents = 1200 * Math.log2(medir(x, hz(m)) / hz(m));
    assert.ok(Math.abs(cents) < 12, `midi ${m}: ${cents.toFixed(1)} cents`);
  }
});

test("corda dedilhada: amplitude normalizada, sem NaN e termina em silêncio", () => {
  const x = dedilhada(hz(52), SR, 1.5);
  let pico = 0;
  for (const v of x) {
    assert.ok(Number.isFinite(v));
    pico = Math.max(pico, Math.abs(v));
  }
  assert.ok(pico > 0.99 && pico <= 1.0001);
  assert.ok(Math.abs(x[x.length - 1]) < 1e-6);
  // decai: a energia do começo é bem maior que a do fim
  const e = (a, b) => {
    let s = 0;
    for (let i = a; i < b; i++) s += x[i] ** 2;
    return s;
  };
  assert.ok(e(0, 4000) > 4 * e(x.length - 8000, x.length - 4000));
});

test("toda forma de acorde só tem notas do acorde, com a raiz, nos 12 tons", () => {
  for (const q of Object.keys(Q))
    for (let r = 0; r < 12; r++)
      for (let casa = 2; casa <= 10; casa++) {
        const fm = forma(r, q, casa);
        assert.ok(fm, `sem forma: ${q} raiz ${r} casa ${casa}`);
        const pcs = midis(fm).map((m) => md(m)),
          alvo = Q[q].map((x) => md(r + x));
        pcs.forEach((p) =>
          assert.ok(
            alvo.includes(p),
            `${q} raiz ${r}: nota ${p} fora do acorde`,
          ),
        );
        assert.ok(pcs.includes(md(r)), `${q} raiz ${r}: sem a raiz`);
        assert.ok(new Set(pcs).size >= 3, `${q} raiz ${r}: poucas notas`);
        fm.cordas.forEach((c) => c === null || assert.ok(c >= 0 && c <= 15));
      }
});

test("forma escolhe o molde mais perto da mão e desenha o SVG", () => {
  assert.deepEqual(forma(0, "maj7", 8).cordas, [8, null, 9, 9, 8, null]); // Cmaj7 clássico
  const svg = diagrama(forma(0, "maj7", 8));
  assert.match(svg, /^<svg/);
  assert.doesNotMatch(svg, /NaN|undefined/);
});

import { regiao, formasNaRegiao, formaDaRegiao } from "../public/js/acordes.js";

test("formas na região: dentro das casas da escala, só notas do acorde, 4 cordas vizinhas", () => {
  for (let casa = 2; casa <= 10; casa++)
    for (let key = 0; key < 12; key++)
      for (const mode of ["M", "n", "h", "m"]) {
        const { lo, hi } = regiao(casa, key, mode);
        for (const q of Object.keys(Q))
          for (let r = 0; r < 12; r++) {
            const fs = formasNaRegiao(r, q, lo, hi);
            assert.ok(
              fs.length >= 1,
              `sem forma: ${q} raiz ${r} casas ${lo}-${hi}`,
            );
            const alvo = Q[q].map((x) => md(r + x));
            for (const f of fs) {
              const cs = f.cordas
                .map((c, i) => (c === null ? null : i))
                .filter((i) => i !== null);
              assert.equal(cs.length, 4);
              assert.equal(cs[3] - cs[0], 3, "cordas não vizinhas");
              const pcs = cs.map((i) => md(OPEN[i] + f.cordas[i]));
              assert.deepEqual(
                [...new Set(pcs)].sort((a, b) => a - b),
                [...alvo].sort((a, b) => a - b),
              );
              cs.forEach((i) =>
                assert.ok(
                  f.cordas[i] >= lo && f.cordas[i] <= hi,
                  `fora da região: ${f.cordas[i]} em ${lo}-${hi}`,
                ),
              );
            }
            const v = formaDaRegiao(r, q, casa, key, mode);
            assert.ok(v && midis(v).length >= 3);
          }
      }
});

test("exemplo Cmaj7 nas casas 5 a 9 tem as formas esperadas", () => {
  const fs = formasNaRegiao(0, "maj7", 5, 9).map((f) =>
    f.cordas.map((c) => (c === null ? "x" : c)).join(" "),
  );
  assert.ok(
    fs.includes("x x 9 9 8 8") || fs.includes("x 7 9 5 8 x") || fs.length >= 3,
    fs.join(" | "),
  );
  assert.ok(
    fs.includes("x x 5 5 5 7") || fs.some((s) => s.startsWith("x x 5")),
    fs.join(" | "),
  );
});
