import test from "node:test";
import assert from "node:assert/strict";
import { karplus, palhetada } from "../public/js/corda.js";

const SR = 44100;

// frequência por autocorrelação (em Hz), no trecho após o ataque
function medir(x, fmin, fmax) {
  const ini = 2000,
    len = 8000;
  let melhor = 0,
    lag = 0;
  for (let l = Math.floor(SR / fmax); l <= Math.ceil(SR / fmin); l++) {
    let s = 0;
    for (let i = 0; i < len; i++) s += x[ini + i] * x[ini + i + l];
    if (s > melhor) [melhor, lag] = [s, l];
  }
  return SR / lag;
}

test("karplus afina dentro de 1% em várias notas", () => {
  for (const f of [82.41, 196, 440, 880]) {
    const m = medir(karplus(f, SR, 0.5), f * 0.85, f * 1.15);
    assert.ok(Math.abs(m / f - 1) < 0.01, `${f} Hz medido ${m}`);
  }
});

test("karplus decai, sem NaN, determinístico", () => {
  const a = karplus(220, SR, 2),
    b = karplus(220, SR, 2);
  assert.deepEqual(a, b);
  assert.ok(a.every(Number.isFinite));
  const pico = (i, j) => Math.max(...a.slice(i, j).map(Math.abs));
  assert.ok(pico(SR * 1.5, SR * 2) < pico(0, SR * 0.5) * 0.5);
});

test("karplus rejeita parâmetros inválidos", () => {
  assert.throws(() => karplus(0, SR, 1), RangeError);
  assert.throws(() => karplus(440, SR, 0), RangeError);
});

test("palhetada: ordem, atrasos crescentes e intensidade limitada", () => {
  const notas = [40, 47, 52, 56, 59, 64],
    p = palhetada(notas, { baixo: true, rnd: () => 0.5 }),
    q = palhetada(notas, { baixo: false, rnd: () => 0.5 });
  assert.deepEqual(p.map((n) => n.m), notas);
  assert.deepEqual(q.map((n) => n.m), [...notas].reverse());
  assert.equal(p[0].dt, 0);
  for (let i = 1; i < p.length; i++) assert.ok(p[i].dt > p[i - 1].dt);
  assert.ok(p.at(-1).dt > 0.08 && p.at(-1).dt < 0.2);
  assert.ok(p.every((n) => n.v > 0 && n.v <= 0.6));
  assert.ok(q[0].v < p[0].v, "palhetada para cima é mais leve");
});
