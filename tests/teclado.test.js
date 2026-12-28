import test from "node:test";
import assert from "node:assert/strict";
import { mapearTeclas } from "../public/js/teclado.js";
import { load, S } from "../public/js/estado.js";

const DO_MAIOR = [0, 2, 4, 5, 7, 9, 11].map((grau) => ({
  m: 60 + grau,
  g: grau,
}));

test("mapa cobre duas oitavas e destaca escala, tônica, acorde e nota-alvo", () => {
  const teclas = mapearTeclas({
    escala: DO_MAIOR,
    tom: 0,
    modo: "M",
    inicio: 48,
    acordePcs: [0, 4, 7],
    alvo: 67,
  });
  assert.equal(teclas.length, 25);
  assert.equal(teclas[0].midi, 48);
  assert.equal(teclas.at(-1).midi, 72);
  assert.equal(teclas.filter((tecla) => tecla.branca).length, 15);

  const do4 = teclas.find((tecla) => tecla.midi === 60);
  assert.equal(do4.nome, "Dó");
  assert.equal(do4.grau, "1");
  assert.equal(do4.tonica, true);
  assert.equal(do4.acorde, true);
  assert.equal(do4.escala, true);

  const sol4 = teclas.find((tecla) => tecla.midi === 67);
  assert.equal(sol4.alvo, true);
  assert.equal(sol4.acorde, true);
});

test("notas são nomeadas conforme a tonalidade e cobrem teclas pretas", () => {
  const teclas = mapearTeclas({
    escala: [{ m: 65, g: 0 }, { m: 70, g: 5 }],
    tom: 5,
    modo: "M",
    inicio: 60,
    oitavas: 1,
  });
  assert.equal(teclas.length, 13);
  assert.equal(teclas.find((tecla) => tecla.midi === 70).nome, "Si♭");
  assert.equal(teclas.find((tecla) => tecla.midi === 66).branca, false);
});

test("mapa rejeita escalas, tons e registros inválidos", () => {
  const base = { escala: DO_MAIOR, tom: 0, modo: "M" };
  assert.throws(() => mapearTeclas({ ...base, tom: 12 }), RangeError);
  assert.throws(() => mapearTeclas({ ...base, inicio: 49 }), RangeError);
  assert.throws(() => mapearTeclas({ ...base, oitavas: 5 }), RangeError);
  assert.throws(() => mapearTeclas({ ...base, escala: [{ m: 60 }] }), RangeError);
});

test("registro de teclado salvo aceita apenas oitavas disponíveis", () => {
  load({ tecladoRegistro: 60 });
  assert.equal(S.tecladoRegistro, 60);
  load({ tecladoRegistro: 49 });
  assert.equal(S.tecladoRegistro, 48);
  load({ tecladoRegistro: 48 });
});
