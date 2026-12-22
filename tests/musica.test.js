// Confere a teoria musical do app, importando os módulos de public/js.
import test from "node:test";
import assert from "node:assert/strict";
import {
  OPEN,
  F,
  place,
  placeForma,
  notes,
  posicoesDaNota,
  pentatonica,
  sequenciaVaiTresVoltaUm,
  md,
} from "../public/js/escala.js";
import { B, Q, build } from "../public/js/bases.js";
import {
  campoHarmonico,
  aplicacaoPentatonicaII_V_I,
} from "../public/js/harmonia.js";

const ESCALAS = {
  M: [0, 2, 4, 5, 7, 9, 11],
  n: [0, 2, 3, 5, 7, 8, 10],
  h: [0, 2, 3, 5, 7, 8, 11],
  m: [0, 2, 3, 5, 7, 9, 11],
};

test("cada forma tem só notas da escala, em ordem e sem buracos", () => {
  for (let casa = 2; casa <= 10; casa++)
    for (let tom = 0; tom < 12; tom++)
      for (const [modo, graus] of Object.entries(ESCALAS)) {
        const pos = place(modo === "M" ? tom : md(tom + 3), casa);
        assert.ok(pos, `sem forma: casa ${casa}, tom ${tom}`);
        assert.ok(Math.abs(pos.p - casa) <= 1, "a mão andou mais de uma casa");
        const ns = notes(pos.i, pos.p, tom, modo);
        ns.forEach((n, j) => {
          assert.ok(graus.includes(n.g), `nota fora: tom ${tom} ${modo}`);
          assert.ok(n.of >= 0 && n.of <= 4, "abertura maior que cinco casas");
          if (j)
            assert.equal(
              n.g,
              graus[(graus.indexOf(ns[j - 1].g) + 1) % 7],
              "pulou um grau",
            );
        });
      }
});

test("formas pentatônicas maior e menor têm os cinco graus corretos nos 12 tons", () => {
  const pentatonicas = {
    M: [0, 2, 4, 7, 9],
    n: [0, 3, 5, 7, 10],
  };
  const tonicasDasFormas = [11, 1, 4, 6, 9];
  for (const [modo, graus] of Object.entries(pentatonicas))
    for (let transposicao = 0; transposicao < 12; transposicao++) {
      const encontrados = new Set();
      for (let forma = 0; forma < 5; forma++) {
        const relativaMenor = modo === "n" ? -3 : 0;
        const tom = md(tonicasDasFormas[forma] + relativaMenor + transposicao);
        const escala = notes(forma, 6 + transposicao, tom, modo);
        const notas = pentatonica(escala, modo);
        assert.ok(notas.length, `forma vazia: ${modo}, tom ${tom}`);
        notas.forEach((n) => {
          assert.ok(graus.includes(md(n.g)), `nota fora: ${modo}, tom ${tom}`);
          encontrados.add(md(n.g));
        });
      }
      assert.deepEqual([...encontrados].sort((a, b) => a - b), graus);
    }
  assert.throws(() => pentatonica([], "h"), RangeError);
});

test("nota-alvo tem posições no braço em cada região de cinco casas", () => {
  for (let nota = 0; nota < 12; nota++) {
    const posicoes = posicoesDaNota(nota, 5, 5);
    assert.ok(posicoes.length, `nota ${nota} sem posição na região`);
    posicoes.forEach(({ s, f, m }) => {
      assert.equal(md(m), nota);
      assert.equal(m, OPEN[s] + f);
      assert.ok(f >= 5 && f < 10);
    });
  }
  assert.throws(() => posicoesDaNota(12, 5, 5), RangeError);
  assert.throws(() => posicoesDaNota(0, -1, 5), RangeError);
  assert.throws(() => posicoesDaNota(0, 5, 0), RangeError);
});

test("cada forma pode ser posicionada perto das quatro regiões", () => {
  for (let forma = 0; forma < F.length; forma++)
    for (let tonica = 0; tonica < 12; tonica++)
      for (const regiao of [3, 8, 13, 18]) {
        const posicao = placeForma(forma, tonica, regiao);
        const candidatas = [];
        for (let p = 0; p <= 20; p++)
          if (md(OPEN[F[forma].c] + p + F[forma].o) === tonica)
            candidatas.push(p);
        const maisProxima = candidatas.sort(
          (a, b) =>
            Math.abs(a - regiao) - Math.abs(b - regiao) || a - b,
        )[0];
        assert.equal(posicao.i, forma);
        assert.equal(posicao.p, maisProxima);
        assert.equal(
          md(OPEN[F[forma].c] + posicao.p + F[forma].o),
          tonica,
        );
        assert.ok(posicao.p >= 0 && posicao.p <= 20);
      }
  assert.throws(() => placeForma(-1, 0, 3), RangeError);
  assert.throws(() => placeForma(0, 12, 3), RangeError);
  assert.throws(() => placeForma(0, 0, 25), RangeError);
});

test("sequência vai três, volta um desloca o início um grau por grupo", () => {
  const notas = [0, 2, 4, 5, 7].map((m) => ({ m }));
  assert.deepEqual(
    sequenciaVaiTresVoltaUm(notas).map((nota) => nota.m),
    [0, 2, 4, 2, 4, 5, 4, 5, 7],
  );
  assert.deepEqual(
    sequenciaVaiTresVoltaUm(notas, 1).map((nota) => nota.m),
    [2, 4, 5, 4, 5, 7],
  );
  assert.throws(
    () => sequenciaVaiTresVoltaUm(notas.slice(0, 2)),
    RangeError,
  );
  assert.throws(() => sequenciaVaiTresVoltaUm(notas, 3), RangeError);
});

test("aplicações pentatônicas Dórico, alterada e Lídia estão corretas nos 12 tons", () => {
  const esperado = [
    {
      acorde: "Dm7",
      escala: "Mi menor pentatônica",
      cor: "Dórico",
      formula: ["9", "♭3", "11", "13", "1"],
      alvo: "♭3",
      frase: [2, 5, 2, 3],
      fraseAlternativa: [5, 7, 2, 3],
      intervalos: [0, 2, 5, 7, 9],
    },
    {
      acorde: "G7",
      escala: "Si♭ menor pentatônica",
      cor: "Dominante alterado",
      formula: ["♯9", "♭5", "♯5", "♭7", "♭9"],
      alvo: "3",
      frase: [1, 6, 3, 4],
      fraseAlternativa: [6, 8, 3, 4],
      intervalos: [1, 3, 6, 8, 10],
    },
    {
      acorde: "Cmaj7",
      escala: "Ré maior pentatônica",
      cor: "Lídio",
      formula: ["9", "3", "♯11", "13", "7"],
      alvo: "1",
      frase: [2, 6, 11, 12],
      fraseAlternativa: [6, 9, 11, 12],
      intervalos: [2, 4, 6, 9, 11],
    },
  ];
  const emDo = aplicacaoPentatonicaII_V_I(0);
  assert.deepEqual(
    emDo.map(
      ({ acorde, escala, cor, formula, alvo, frase, fraseAlternativa }) => ({
        acorde: acorde.simbolo,
        escala,
        cor,
        formula,
        alvo,
        frase: frase.map((nota) => nota.intervalo),
        fraseAlternativa: fraseAlternativa.map((nota) => nota.intervalo),
      }),
    ),
    esperado.map(
      ({ acorde, escala, cor, formula, alvo, frase, fraseAlternativa }) => ({
        acorde,
        escala,
        cor,
        formula,
        alvo,
        frase,
        fraseAlternativa,
      }),
    ),
  );
  for (let tom = 0; tom < 12; tom++) {
    const aplicacoes = aplicacaoPentatonicaII_V_I(tom);
    assert.equal(aplicacoes.length, esperado.length);
    aplicacoes.forEach((item, i) => {
      const raiz = item.acorde.notas[0].midi;
      const intervalos = item.notas
        .map((nota) => md(nota.midi - raiz))
        .sort((a, b) => a - b);
      assert.deepEqual(intervalos, esperado[i].intervalos, `${i}º acorde, tom ${tom}`);
      assert.deepEqual(item.formula, esperado[i].formula);
      assert.deepEqual(
        item.frase.map((nota) => nota.intervalo),
        esperado[i].frase,
      );
      assert.deepEqual(
        item.fraseAlternativa.map((nota) => nota.intervalo),
        esperado[i].fraseAlternativa,
      );
      assert.equal(
        item.frase.at(-1).intervalo - item.frase.at(-2).intervalo,
        1,
        "a frase resolve por semitom",
      );
      assert.equal(
        item.fraseAlternativa.at(-1).intervalo -
          item.fraseAlternativa.at(-2).intervalo,
        1,
        "a variação também resolve por semitom",
      );
      assert.equal(
        item.fraseAlternativa.at(-1).intervalo,
        item.frase.at(-1).intervalo,
        "as duas frases resolvem no mesmo alvo",
      );
      item.fraseAlternativa.slice(0, -1).forEach((nota) =>
        assert.ok(
          esperado[i].intervalos.includes(md(nota.midi - raiz)),
          "a variação usa notas da pentatônica associada",
        ),
      );
      assert.ok(
        item.acorde.notas.some(
          (nota) =>
            md(nota.midi - raiz) === md(item.frase.at(-1).intervalo),
        ),
        "a frase termina em uma nota do acorde",
      );
      for (const casa of [3, 6, 8, 13, 18]) {
        const posicao = place(
          item.modo === "M" ? item.tonica : md(item.tonica + 3),
          casa,
        );
        assert.ok(
          posicao,
          `sem posição para ${item.escala}, tom ${tom}, casa ${casa}`,
        );
        const primeiraCasa = posicao.p - 1;
        const desenho = pentatonica(
          notes(posicao.i, posicao.p, item.tonica, item.modo),
          item.modo,
        );
        assert.ok(
          desenho.length,
          `desenho vazio para ${item.escala}, tom ${tom}, casa ${casa}`,
        );
        assert.ok(
          desenho.some((nota) => md(nota.g) === 0),
          `sem tônica para ${item.escala}, tom ${tom}, casa ${casa}`,
        );
        assert.ok(
          posicoesDaNota(
            md(item.frase.at(-1).midi),
            primeiraCasa,
            5,
          ).length,
          `nota-alvo sem posição para ${item.escala}, tom ${tom}, casa ${casa}`,
        );
      }
      for (const regiao of [3, 8, 13, 18])
        for (let forma = 0; forma < F.length; forma++) {
          const raizMaior =
            item.modo === "M" ? item.tonica : md(item.tonica + 3);
          const posicao = placeForma(forma, raizMaior, regiao);
          const desenho = pentatonica(
            notes(posicao.i, posicao.p, item.tonica, item.modo),
            item.modo,
          );
          assert.ok(
            desenho.length,
            `forma ${forma + 1} vazia: ${item.escala}, tom ${tom}, região ${regiao}`,
          );
          assert.ok(
            posicoesDaNota(
              md(item.frase.at(-1).midi),
              Math.max(0, posicao.p - 1),
              6,
            ).length,
            `forma ${forma + 1} sem nota-alvo: ${item.escala}, tom ${tom}, região ${regiao}`,
          );
        }
    });
  }
  assert.throws(() => aplicacaoPentatonicaII_V_I(-1), RangeError);
  assert.throws(() => aplicacaoPentatonicaII_V_I(12), RangeError);
});

test("campo harmônico maior tem os acordes e intervalos esperados nos 12 tons", () => {
  const intervalos = {
    triades: [
      [0, 4, 7],
      [0, 3, 7],
      [0, 3, 7],
      [0, 4, 7],
      [0, 4, 7],
      [0, 3, 7],
      [0, 3, 6],
    ],
    setimas: [
      [0, 4, 7, 11],
      [0, 3, 7, 10],
      [0, 3, 7, 10],
      [0, 4, 7, 11],
      [0, 4, 7, 10],
      [0, 3, 7, 10],
      [0, 3, 6, 10],
    ],
  };
  for (let tom = 0; tom < 12; tom++)
    for (const [formato, esperados] of Object.entries(intervalos)) {
      const acordes = campoHarmonico(tom, formato);
      assert.equal(acordes.length, 7);
      acordes.forEach((acorde, i) => {
        const relativos = acorde.notas.map((nota) =>
          md(nota.midi - acorde.notas[0].midi),
        );
        assert.deepEqual(relativos, esperados[i], `${formato}, tom ${tom}`);
        assert.ok(acorde.simbolo.length);
        assert.ok(acorde.qualidade.length);
        assert.ok(acorde.notas.every((nota) => nota.nome && Number.isInteger(nota.midi)));
      });
    }
  assert.deepEqual(
    campoHarmonico(0).map((acorde) => acorde.simbolo),
    ["C", "Dm", "Em", "F", "G", "Am", "B°"],
  );
  assert.deepEqual(
    campoHarmonico(0, "setimas").map((acorde) => acorde.simbolo),
    ["Cmaj7", "Dm7", "Em7", "Fmaj7", "G7", "Am7", "Bm7♭5"],
  );
  assert.deepEqual(
    campoHarmonico(1).map((acorde) => acorde.simbolo),
    ["D♭", "E♭m", "Fm", "G♭", "A♭", "B♭m", "C°"],
  );
  assert.throws(() => campoHarmonico(12), RangeError);
  assert.throws(() => campoHarmonico(0, "outro"), RangeError);
});

test("todo acorde das bases cabe na escala indicada, nos 12 tons", () => {
  B.forEach((base, i) => {
    for (let tom = 0; tom < 12; tom++)
      for (const c of build(i, tom)) {
        for (const x of Q[c.q])
          assert.ok(
            ESCALAS[c.m].includes(md(c.r + x - c.k)),
            `${base.n}: ${c.n}`,
          );
        assert.doesNotMatch(c.n, /undefined|NaN/);
      }
  });
});
