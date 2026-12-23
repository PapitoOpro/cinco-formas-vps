import test from "node:test";
import assert from "node:assert/strict";
import { reduzir } from "../public/js/palco.js";

const A = { min: false, auto: false };

test("tocar com o painel aberto minimiza sozinho; parar reabre", () => {
  const tocando = reduzir(A, "tocar");
  assert.deepEqual(tocando, { min: true, auto: true });
  assert.deepEqual(reduzir(tocando, "parar"), A);
});

test("se a pessoa já tinha minimizado, tocar e parar não mexem", () => {
  const m = { min: true, auto: false };
  assert.deepEqual(reduzir(m, "tocar"), m);
  assert.deepEqual(reduzir(m, "parar"), m);
});

test("abrir à mão durante a base vale: parar não muda mais nada", () => {
  const aberto = reduzir(reduzir(A, "tocar"), "alternar");
  assert.deepEqual(aberto, { min: false, auto: false });
  assert.deepEqual(reduzir(aberto, "parar"), aberto);
});

test("alternar inverte e cancela o modo automático; evento inválido é rejeitado", () => {
  assert.deepEqual(reduzir(A, "alternar"), { min: true, auto: false });
  assert.throws(() => reduzir(A, "x"), RangeError);
});
