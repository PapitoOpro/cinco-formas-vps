import test from "node:test";
import assert from "node:assert/strict";
import {
  INSTRUMENTOS,
  instrumento,
  validarInstrumento,
} from "../public/js/instrumentos.js";
import { OPEN } from "../public/js/escala.js";

test("guitarra padrão: afinação E A D G B e, 6 cordas, rótulos coerentes", () => {
  const g = instrumento();
  assert.deepEqual(g.afinacao, [40, 45, 50, 55, 59, 64]);
  assert.deepEqual(g.rotulos, ["E", "A", "D", "G", "B", "e"]);
  assert.equal(g.casas, 24);
  assert.deepEqual(OPEN, g.afinacao);
});

test("todo instrumento cadastrado é válido", () => {
  for (const id of Object.keys(INSTRUMENTOS)) assert.ok(validarInstrumento(instrumento(id)));
});

test("instrumento desconhecido e configurações inválidas são rejeitados", () => {
  assert.throws(() => instrumento("banjo"), RangeError);
  const base = INSTRUMENTOS.guitarra;
  for (const ruim of [
    null,
    { ...base, afinacao: [40, 45, 50] },
    { ...base, afinacao: [40, 45, 45, 55, 59, 64] },
    { ...base, afinacao: [40, 45, 50, 55, 59, 200] },
    { ...base, afinacao: [40, 45, 50, 55, 59, 64.5] },
    { ...base, rotulos: ["E", "A"] },
    { ...base, casas: 5 },
  ])
    assert.throws(() => validarInstrumento(ruim), RangeError);
});
