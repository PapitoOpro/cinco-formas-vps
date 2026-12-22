import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { camadaDe, escolher, maisProxima } from "../public/js/amostras.js";

test("camadaDe divide a intensidade em n camadas e limita os extremos", () => {
  assert.deepEqual([0, 0.3, 0.5, 0.9, 1, 1.4, -1].map((v) => camadaDe(v, 3)), [0, 0, 1, 2, 2, 2, 0]);
});

test("escolher usa a camada certa e não repete a variação anterior", () => {
  const cams = [["a"], ["b1", "b2"], ["c1", "c2"]];
  assert.equal(escolher(cams, 0.1).item, "a");
  assert.equal(escolher(cams, 0.5, () => 0, -1).item, "b1");
  assert.equal(escolher(cams, 0.5, () => 0, 0).item, "b2");
  assert.equal(escolher(cams, 0.95, () => 0.99, 1).item, "c1");
});

test("maisProxima devolve a amostra vizinha e a taxa que afina", () => {
  const ms = [28, 29, 30, 39];
  assert.deepEqual(maisProxima(ms, 29), { midi: 29, taxa: 1 });
  const r = maisProxima(ms, 51);
  assert.equal(r.midi, 39);
  assert.equal(r.taxa, 2);
  assert.throws(() => maisProxima([], 40), RangeError);
});

test("manifesto aponta só para arquivos que existem e há licença registrada", () => {
  const raiz = new URL("../public/samples/", import.meta.url),
    man = JSON.parse(readFileSync(new URL("manifesto.json", raiz), "utf8")),
    arqs = [...Object.values(man.baixo), ...Object.values(man.bateria).flat(2)];
  assert.ok(arqs.length >= 40);
  for (const a of arqs) assert.ok(existsSync(new URL(a, raiz)), `falta ${a}`);
  assert.ok(existsSync(new URL("LICENCAS.txt", raiz)));
  for (const camadas of Object.values(man.bateria)) assert.equal(camadas.length, 3);
});
