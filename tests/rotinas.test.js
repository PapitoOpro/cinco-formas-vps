import test from "node:test";
import assert from "node:assert/strict";
import {
  ROTINA_PADRAO,
  ROTINAS_ESTUDO,
  rotinaValida,
} from "../public/js/rotinas.js";
import { load, S } from "../public/js/estado.js";

test("cada rotina distribui exatamente o tempo anunciado", () => {
  assert.equal(rotinaValida(ROTINA_PADRAO), true);
  assert.equal(ROTINAS_ESTUDO.length, 3);
  for (const rotina of ROTINAS_ESTUDO) {
    assert.equal(
      rotina.passos.reduce((total, passo) => total + passo.minutos, 0),
      rotina.duracao,
      rotina.id,
    );
    assert.equal(
      rotina.passosTeclado.reduce((total, passo) => total + passo.minutos, 0),
      rotina.duracao,
      `${rotina.id} no teclado`,
    );
    assert.match(rotina.aula, /^#estudo-/);
  }
});

test("rotina salva desconhecida volta para a opção padrão", () => {
  assert.equal(rotinaValida("__proto__"), false);
  load({ rotina: "__proto__" });
  assert.equal(S.rotina, ROTINA_PADRAO);
  load({ rotina: ROTINA_PADRAO });
});
