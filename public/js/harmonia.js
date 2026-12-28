import { md, nome, PENTATONICA, pt, spell } from "./escala.js";

const ESCALA = [0, 2, 4, 5, 7, 9, 11];
const FORMATOS = {
  triades: {
    sufixos: ["", "m", "m", "", "", "m", "°"],
    qualidade: ["maior", "menor", "menor", "maior", "maior", "menor", "diminuto"],
    romanos: ["I", "ii", "iii", "IV", "V", "vi", "vii°"],
    intervalos: [
      [0, 4, 7],
      [0, 3, 7],
      [0, 3, 7],
      [0, 4, 7],
      [0, 4, 7],
      [0, 3, 7],
      [0, 3, 6],
    ],
  },
  setimas: {
    sufixos: ["maj7", "m7", "m7", "maj7", "7", "m7", "m7♭5"],
    qualidade: [
      "maior com sétima maior",
      "menor com sétima menor",
      "menor com sétima menor",
      "maior com sétima maior",
      "dominante",
      "menor com sétima menor",
      "meio-diminuto",
    ],
    romanos: ["Imaj7", "ii7", "iii7", "IVmaj7", "V7", "vi7", "viiø7"],
    intervalos: [
      [0, 4, 7, 11],
      [0, 3, 7, 10],
      [0, 3, 7, 10],
      [0, 4, 7, 11],
      [0, 4, 7, 10],
      [0, 3, 7, 10],
      [0, 3, 6, 10],
    ],
  },
};
const FUNCOES = [
  "Tônica",
  "Subdominante",
  "Tônica",
  "Subdominante",
  "Dominante",
  "Tônica",
  "Dominante",
];

export function campoHarmonico(key, formato = "triades") {
  if (!Number.isInteger(key) || key < 0 || key > 11)
    throw new RangeError(`Tom inválido: ${key}`);
  const dados = FORMATOS[formato];
  if (!dados) throw new RangeError(`Formato harmônico inválido: ${formato}`);

  return ESCALA.map((_, grau) => {
    const notas = dados.intervalos[grau].map((intervalo, indice) => {
      const escalaGrau = (grau + indice * 2) % 7;
      const nome = spell(key, "M", ESCALA[escalaGrau]);
      const semitons = intervalo + ESCALA[grau];
      return {
        nome,
        midi: 60 + key + semitons,
      };
    });
    return {
      grau: grau + 1,
      romano: dados.romanos[grau],
      simbolo: notas[0].nome + dados.sufixos[grau],
      qualidade: dados.qualidade[grau],
      funcao: FUNCOES[grau],
      notas,
    };
  });
}

const CORES_II_V_I = [
  {
    papel: "II",
    acorde: 1,
    raizPentatonica: 4,
    intervaloSobreAcorde: 2,
    modo: "n",
    cor: "Dórico",
    formula: ["9", "♭3", "11", "13", "1"],
    alvo: "♭3",
    frase: [2, 5, 2, 3],
    fraseAlternativa: [5, 7, 2, 3],
  },
  {
    papel: "V",
    acorde: 4,
    raizPentatonica: 10,
    intervaloSobreAcorde: 3,
    modo: "n",
    cor: "Dominante alterado",
    formula: ["♯9", "♭5", "♯5", "♭7", "♭9"],
    alvo: "3",
    frase: [1, 6, 3, 4],
    fraseAlternativa: [6, 8, 3, 4],
  },
  {
    papel: "I",
    acorde: 0,
    raizPentatonica: 2,
    intervaloSobreAcorde: 2,
    modo: "M",
    cor: "Lídio",
    formula: ["9", "3", "♯11", "13", "7"],
    alvo: "1",
    frase: [2, 6, 11, 12],
    fraseAlternativa: [6, 9, 11, 12],
  },
];

export function aplicacaoPentatonicaII_V_I(key) {
  if (!Number.isInteger(key) || key < 0 || key > 11)
    throw new RangeError(`Tom inválido: ${key}`);
  const acordes = campoHarmonico(key, "setimas");
  return CORES_II_V_I.map((item) => {
    const acorde = acordes[item.acorde];
    const raiz = md(key + item.raizPentatonica);
    const raizMidi = acorde.notas[0].midi + item.intervaloSobreAcorde;
    const montarFrase = (intervalos) =>
      intervalos.map((intervalo) => ({
        nome: pt(nome(md(acorde.notas[0].midi + intervalo), "M")),
        midi: acorde.notas[0].midi + intervalo,
        intervalo,
      }));
    return {
      papel: item.papel,
      acorde,
      tonica: raiz,
      modo: item.modo,
      cor: item.cor,
      escala: `${pt(nome(raiz, "M"))} ${item.modo === "n" ? "menor" : "maior"} pentatônica`,
      formula: item.formula,
      alvo: item.alvo,
      frase: montarFrase(item.frase),
      fraseAlternativa: montarFrase(item.fraseAlternativa),
      notas: PENTATONICA[item.modo].map((intervalo) => ({
        nome: pt(nome(md(raiz + intervalo), "M")),
        midi: raizMidi + intervalo,
      })),
    };
  });
}

export const PROGRESSAO_MAX = 16;
export const PROGRESSOES_PRONTAS = [
  { nome: "I–IV–V–I", graus: [1, 4, 5, 1] },
  { nome: "ii–V–I", graus: [2, 5, 1] },
  { nome: "I–vi–IV–V", graus: [1, 6, 4, 5] },
  { nome: "I–vi–ii–V", graus: [1, 6, 2, 5] },
];

export function validarGraus(graus) {
  if (
    !Array.isArray(graus) ||
    graus.length < 1 ||
    graus.length > PROGRESSAO_MAX ||
    !graus.every((g) => Number.isInteger(g) && g >= 1 && g <= 7)
  )
    throw new RangeError(
      `Progressão inválida: use de 1 a ${PROGRESSAO_MAX} graus entre 1 e 7`,
    );
  return graus;
}

export function montarProgressao(key, formato, graus) {
  validarGraus(graus);
  const campo = campoHarmonico(key, formato);
  return graus.map((g) => campo[g - 1]);
}

// Notas-guia: a 3ª e a 7ª (sétimas) ou a 3ª e a 5ª (tríades).
export function notasGuia(acorde) {
  const [, terca, quinta, setima] = acorde.notas;
  const segunda = setima ?? quinta;
  return [
    { rotulo: "3ª", ...terca },
    { rotulo: setima ? "7ª" : "5ª", ...segunda },
  ];
}

const distancia = (de, para) => ((para - de + 18) % 12) - 6;
const tipoMovimento = (d) =>
  d === 0 ? "nota comum" : Math.abs(d) === 1 ? "semitom" : Math.abs(d) === 2 ? "tom" : "salto";

// Para cada par de acordes vizinhos, leva cada nota-guia a uma nota-guia diferente do
// acorde seguinte, escolhendo o par que soma o menor movimento.
export function conducaoDeVozes(acordes) {
  if (!Array.isArray(acordes) || acordes.length < 2) return [];
  return acordes.slice(0, -1).map((atual, i) => {
    const proximo = acordes[i + 1];
    const origens = notasGuia(atual);
    const [a, b] = notasGuia(proximo);
    const custo = (destinos) =>
      origens.reduce((s, o, j) => s + Math.abs(distancia(o.midi, destinos[j].midi)), 0);
    const destinos = custo([a, b]) <= custo([b, a]) ? [a, b] : [b, a];
    return {
      de: atual.simbolo,
      para: proximo.simbolo,
      vozes: origens.map((origem, j) => {
        const alvo = destinos[j];
        const semitons = distancia(origem.midi, alvo.midi);
        return {
          de: origem.nome,
          deRotulo: origem.rotulo,
          para: alvo.nome,
          paraRotulo: alvo.rotulo,
          semitons,
          tipo: tipoMovimento(semitons),
        };
      }),
    };
  });
}
