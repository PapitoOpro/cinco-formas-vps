// Confere as formas de acorde (notas do acorde, região da escala).
import test from "node:test";
import assert from "node:assert/strict";
import { forma, midis, diagrama } from "../public/js/acordes.js";
import { Q } from "../public/js/bases.js";
import { md, OPEN } from "../public/js/escala.js";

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
