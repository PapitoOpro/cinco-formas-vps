import test from "node:test";
import assert from "node:assert/strict";
import { vozesNoBraco, desenharConducao } from "../public/js/conducao.js";
import { montarProgressao, notasGuia, PROGRESSOES_PRONTAS } from "../public/js/harmonia.js";
import { instrumento } from "../public/js/instrumentos.js";

const inst = instrumento();
const pc = (m) => ((m % 12) + 12) % 12;

test("condução no braço: casas batem com as notas-guia nos 12 tons", () => {
  const progressoes = [
    ...PROGRESSOES_PRONTAS.map((p) => p.graus),
    [1, 4, 7, 3, 6, 2, 5, 1, 4, 7, 3, 6, 2, 5, 1, 1],
  ];
  for (let key = 0; key < 12; key++)
    for (const formato of ["triades", "setimas"])
      for (const graus of progressoes) {
        const acordes = montarProgressao(key, formato, graus);
        const passos = vozesNoBraco(acordes, inst);
        assert.equal(passos.length, graus.length - 1);
        passos.forEach((passo, i) => {
          for (const [campo, acorde] of [["deCasa", acordes[i]], ["paraCasa", acordes[i + 1]]]) {
            const tocadas = passo.vozes.map((v) => pc(inst.afinacao[v.corda] + v[campo])).sort((a, b) => a - b);
            const esperadas = notasGuia(acorde).map((n) => pc(n.midi)).sort((a, b) => a - b);
            assert.deepEqual(tocadas, esperadas);
          }
          passo.vozes.forEach((v, j) => {
            assert.ok(v.paraCasa >= 1 && v.paraCasa <= inst.casas);
            if (i) assert.equal(v.deCasa, passos[i - 1].vozes[j].paraCasa);
          });
        });
      }
});

test("ii–V–I em Dó: uma voz fica e a outra desce um semitom", () => {
  const passos = vozesNoBraco(montarProgressao(0, "setimas", [2, 5, 1]), inst);
  for (const passo of passos)
    assert.deepEqual(
      passo.vozes.map((v) => v.paraCasa - v.deCasa).sort((a, b) => a - b),
      [-1, 0],
    );
});

test("sem troca não há desenho; o SVG descreve as casas para leitor de tela", () => {
  assert.deepEqual(vozesNoBraco(montarProgressao(0, "triades", [1]), inst), []);
  const [passo] = vozesNoBraco(montarProgressao(0, "setimas", [2, 5]), inst);
  const svg = desenharConducao(passo, inst);
  assert.match(svg, /role="img" aria-label="Dm7 para G7\. corda D:/);
});
