// Confere a teoria musical do app. Lê o código direto de public/index.html;
// na Fase 0 do PLANO.md, troque a leitura abaixo por imports dos módulos.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
const trecho = (de, ate) => html.slice(html.indexOf(de), html.indexOf(ate));
const { B, Q, build, place, notes, md } = new Function(`
  const OPEN=[40,45,50,55,59,64], md=(a,b=12)=>((a%b)+b)%b;
  ${trecho('/*LOGIC*/', '/*END*/')}
  ${trecho('const KM = [', '/*FIMBASES*/')}
  return { B, Q, build, place, notes, md };`)();

const ESCALAS = {
  M: [0, 2, 4, 5, 7, 9, 11],
  n: [0, 2, 3, 5, 7, 8, 10],
  h: [0, 2, 3, 5, 7, 8, 11],
  m: [0, 2, 3, 5, 7, 9, 11],
};

test('cada forma tem só notas da escala, em ordem e sem buracos', () => {
  for (let casa = 2; casa <= 10; casa++)
    for (let tom = 0; tom < 12; tom++)
      for (const [modo, graus] of Object.entries(ESCALAS)) {
        const pos = place(modo === 'M' ? tom : md(tom + 3), casa);
        assert.ok(pos, `sem forma: casa ${casa}, tom ${tom}`);
        assert.ok(Math.abs(pos.p - casa) <= 1, 'a mão andou mais de uma casa');
        const ns = notes(pos.i, pos.p, tom, modo);
        ns.forEach((n, j) => {
          assert.ok(graus.includes(n.g), `nota fora: tom ${tom} ${modo}`);
          assert.ok(n.of >= 0 && n.of <= 4, 'abertura maior que cinco casas');
          if (j) assert.equal(n.g, graus[(graus.indexOf(ns[j - 1].g) + 1) % 7], 'pulou um grau');
        });
      }
});

test('todo acorde das bases cabe na escala indicada, nos 12 tons', () => {
  B.forEach((base, i) => {
    for (let tom = 0; tom < 12; tom++)
      for (const c of build(i, tom)) {
        for (const x of Q[c.q])
          assert.ok(ESCALAS[c.m].includes(md(c.r + x - c.k)), `${base.n}: ${c.n}`);
        assert.doesNotMatch(c.n, /undefined|NaN/);
      }
  });
});
