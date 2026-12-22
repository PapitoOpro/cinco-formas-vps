import test from "node:test";
import assert from "node:assert/strict";
import {
  aplicacaoPentatonicaII_V_I,
  campoHarmonico,
  conducaoDeVozes,
  notasGuia,
  montarProgressao,
  PROGRESSAO_MAX,
  PROGRESSOES_PRONTAS,
} from "../public/js/harmonia.js";

const simbolos = (tom, formato) =>
  campoHarmonico(tom, formato).map((a) => a.simbolo);

test("campo de Dó maior: símbolos, romanos e funções", () => {
  assert.deepEqual(simbolos(0, "triades"), ["C", "Dm", "Em", "F", "G", "Am", "B°"]);
  assert.deepEqual(simbolos(0, "setimas"), [
    "Cmaj7", "Dm7", "Em7", "Fmaj7", "G7", "Am7", "Bm7♭5",
  ]);
  const campo = campoHarmonico(0);
  assert.deepEqual(
    campo.map((a) => a.romano),
    ["I", "ii", "iii", "IV", "V", "vi", "vii°"],
  );
  assert.deepEqual(
    campo.map((a) => a.funcao),
    ["Tônica", "Subdominante", "Tônica", "Subdominante", "Dominante", "Tônica", "Dominante"],
  );
  assert.deepEqual(campo.map((a) => a.grau), [1, 2, 3, 4, 5, 6, 7]);
});

test("grafia correta em tons com sustenidos e bemóis", () => {
  assert.deepEqual(simbolos(7, "triades"), ["G", "Am", "Bm", "C", "D", "Em", "F♯°"]);
  assert.deepEqual(simbolos(5, "triades"), ["F", "Gm", "Am", "B♭", "C", "Dm", "E°"]);
});

test("formato padrão é tríades e as notas têm midi na oitava central", () => {
  assert.deepEqual(campoHarmonico(3), campoHarmonico(3, "triades"));
  for (let tom = 0; tom < 12; tom++)
    for (const formato of ["triades", "setimas"])
      campoHarmonico(tom, formato).forEach((acorde) => {
        assert.equal(acorde.notas.length, formato === "triades" ? 3 : 4);
        acorde.notas.forEach((n) => {
          assert.ok(n.midi >= 60 && n.midi < 60 + 11 + 12 + 12, `${n.midi}`);
          assert.equal(typeof n.nome, "string");
        });
        const midis = acorde.notas.map((n) => n.midi);
        assert.deepEqual(midis, [...midis].sort((a, b) => a - b));
      });
});

test("campoHarmonico rejeita tom e formato inválidos", () => {
  for (const tom of [-1, 12, 1.5, NaN, "0", undefined])
    assert.throws(() => campoHarmonico(tom), RangeError, String(tom));
  assert.throws(() => campoHarmonico(0, "nona"), RangeError);
});

test("II–V–I: acordes, papéis e notas-alvo nos 12 tons", () => {
  const alvoSemitons = { II: 3, V: 4, I: 0 }; // ♭3 sobre Dm7, 3 sobre G7, 1 sobre Cmaj7
  for (let tom = 0; tom < 12; tom++) {
    const base = campoHarmonico(tom, "setimas");
    const app = aplicacaoPentatonicaII_V_I(tom);
    assert.deepEqual(app.map((a) => a.papel), ["II", "V", "I"]);
    assert.deepEqual(
      app.map((a) => a.acorde.simbolo),
      [base[1].simbolo, base[4].simbolo, base[0].simbolo],
    );
    for (const a of app) {
      const raiz = a.acorde.notas[0].midi;
      for (const frase of [a.frase, a.fraseAlternativa]) {
        assert.equal(frase.length, 4);
        const alvo = frase.at(-1);
        assert.equal(alvo.midi - raiz, a.papel === "I" ? 12 : alvoSemitons[a.papel], `${a.papel} tom ${tom}`);
        // alvo é nota do acorde; penúltima nota a no máximo um tom de distância (semitom ou tom)
        const noAcorde = a.acorde.notas.some((n) => (n.midi - alvo.midi) % 12 === 0);
        assert.ok(noAcorde, `alvo fora do acorde: ${a.papel} tom ${tom}`);
        assert.ok(Math.abs(frase.at(-2).midi - alvo.midi) <= 2);
        frase.forEach((n) => assert.equal(n.midi, raiz + n.intervalo));
      }
      assert.equal(a.notas.length, 5);
      assert.ok(a.escala.includes("pentatônica"));
    }
  }
});

test("II–V–I: notas da pentatônica seguem a escala anunciada", () => {
  const [ii, v, i] = aplicacaoPentatonicaII_V_I(0);
  assert.equal(ii.escala, "Mi menor pentatônica");
  assert.equal(v.escala, "Si♭ menor pentatônica");
  assert.equal(i.escala, "Ré maior pentatônica");
  assert.deepEqual(i.notas.map((n) => n.nome), ["Ré", "Mi", "Fá♯", "Lá", "Si"]);
  for (const a of [ii, v, i]) {
    const midis = a.notas.map((n) => n.midi);
    assert.deepEqual(midis, [...midis].sort((x, y) => x - y));
  }
});

test("aplicacaoPentatonicaII_V_I rejeita tom inválido", () => {
  for (const tom of [-1, 12, 0.5, null])
    assert.throws(() => aplicacaoPentatonicaII_V_I(tom), RangeError);
});

test("montarProgressao devolve os acordes do campo na ordem dos graus", () => {
  const prog = montarProgressao(0, "setimas", [2, 5, 1]);
  assert.deepEqual(prog.map((a) => a.simbolo), ["Dm7", "G7", "Cmaj7"]);
  assert.deepEqual(
    montarProgressao(7, "triades", [1, 4, 5, 1]).map((a) => a.simbolo),
    ["G", "C", "D", "G"],
  );
  assert.equal(montarProgressao(0, "triades", Array(PROGRESSAO_MAX).fill(1)).length, PROGRESSAO_MAX);
});

test("montarProgressao rejeita graus inválidos, vazio e excesso", () => {
  for (const graus of [[], [0], [8], [1.5], ["1"], null, Array(PROGRESSAO_MAX + 1).fill(1)])
    assert.throws(() => montarProgressao(0, "triades", graus), RangeError);
  assert.throws(() => montarProgressao(12, "triades", [1]), RangeError);
});

test("progressões prontas são válidas nos 12 tons e nos dois formatos", () => {
  for (const p of PROGRESSOES_PRONTAS)
    for (let tom = 0; tom < 12; tom++)
      for (const f of ["triades", "setimas"])
        assert.equal(montarProgressao(tom, f, p.graus).length, p.graus.length, p.nome);
});

test("notas-guia: 3ª e 7ª nas sétimas, 3ª e 5ª nas tríades", () => {
  const [dm7, g7] = montarProgressao(0, "setimas", [2, 5]);
  assert.deepEqual(notasGuia(dm7).map((n) => [n.rotulo, n.nome]), [["3ª", "F"], ["7ª", "C"]]);
  assert.deepEqual(notasGuia(g7).map((n) => [n.rotulo, n.nome]), [["3ª", "B"], ["7ª", "F"]]);
  const [c] = montarProgressao(0, "triades", [1]);
  assert.deepEqual(notasGuia(c).map((n) => [n.rotulo, n.nome]), [["3ª", "E"], ["5ª", "G"]]);
});

test("condução de vozes ii–V–I: 3ª vira nota comum e a 7ª desce semitom, nos 12 tons", () => {
  for (let tom = 0; tom < 12; tom++) {
    const [iiV, vI] = conducaoDeVozes(montarProgressao(tom, "setimas", [2, 5, 1]));
    for (const { vozes, de, para } of [iiV, vI]) {
      const [terca, setima] = vozes;
      assert.deepEqual(
        [terca.semitons, terca.tipo, terca.paraRotulo],
        [0, "nota comum", "7ª"],
        `3ª → 7ª ${de}→${para}, tom ${tom}`,
      );
      assert.deepEqual(
        [setima.semitons, setima.tipo, setima.paraRotulo],
        [-1, "semitom", "3ª"],
        `7ª → 3ª ${de}→${para}, tom ${tom}`,
      );
    }
  }
});

test("condução de vozes: sem transições com menos de dois acordes", () => {
  assert.deepEqual(conducaoDeVozes([]), []);
  assert.deepEqual(conducaoDeVozes(montarProgressao(0, "triades", [1])), []);
  assert.deepEqual(conducaoDeVozes(null), []);
});
