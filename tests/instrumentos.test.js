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

const svgFalso = () => ({
  clientWidth: 600,
  style: {},
  attrs: {},
  innerHTML: "",
  setAttribute(k, v) {
    this.attrs[k] = v;
  },
});
const BAIXO = {
  id: "baixo",
  nome: "Baixo",
  afinacao: [28, 33, 38, 43],
  rotulos: ["E", "A", "D", "G"],
  casas: 20,
};

test("guitarra: formas e moldes de acorde combinam com as 6 cordas", () => {
  const g = instrumento();
  assert.equal(g.formas.length, 5);
  g.formas.forEach((f) => assert.equal(f.s.length, 6));
  for (const moldes of Object.values(g.moldesAcorde))
    for (const m of Object.values(moldes)) assert.equal(m.length, 6);
});

test("formas ou moldes com número de cordas diferente da afinação são rejeitados", () => {
  const g = instrumento();
  assert.throws(
    () => validarInstrumento({ ...BAIXO, formas: g.formas }),
    RangeError,
  );
  assert.throws(
    () => validarInstrumento({ ...BAIXO, moldesAcorde: g.moldesAcorde }),
    RangeError,
  );
  assert.ok(validarInstrumento(BAIXO), "instrumento sem formas é válido para desenhar o braço");
});

test("o braço desenha uma linha e um rótulo por corda (6 na guitarra, 4 no baixo)", async () => {
  const { board } = await import("../public/js/braco.js");
  const conta = (inst) => {
    const svg = svgFalso();
    board(svg, { ns: [], lo: 0, n: 7, h: 280, lab: () => "", inst });
    const linhas = (svg.innerHTML.match(/<line /g) ?? []).length;
    const rotulos = inst.rotulos.map((r) => svg.innerHTML.includes(`>${r}</text>`));
    return { linhas, rotulos, svg };
  };
  const g = conta(instrumento());
  const b = conta(BAIXO);
  assert.equal(g.linhas, 6);
  assert.equal(b.linhas, 4);
  assert.ok(g.rotulos.every(Boolean) && b.rotulos.every(Boolean));
  assert.match(g.svg.attrs.viewBox, /^0 0 600 280$/);
});

test("notas aparecem na corda certa no baixo de 4 cordas", async () => {
  const { board } = await import("../public/js/braco.js");
  const svg = svgFalso();
  board(svg, {
    ns: [{ s: 3, f: 2, g: 0, m: 45 }],
    lo: 0,
    n: 7,
    h: 280,
    lab: () => "X",
    inst: BAIXO,
  });
  assert.match(svg.innerHTML, /data-k="3-2"/);
});
