// Teoria: formas, notas, graus e nomes. Sem DOM, testável no Node.
import { instrumento } from "./instrumentos.js";
const OPEN = instrumento().afinacao,
  md = (a, b = 12) => ((a % b) + b) % b;
const F = [
  {
    c: 0,
    o: 1,
    d: 2,
    s: [
      [0, 1, 3],
      [0, 1, 3],
      [0, 2, 3],
      [0, 2, 3],
      [1, 3],
      [0, 1, 3],
    ],
  },
  {
    c: 0,
    o: 3,
    d: 4,
    s: [
      [0, 2, 3],
      [0, 2, 3],
      [0, 2, 4],
      [0, 2],
      [0, 1, 3],
      [0, 2, 3],
    ],
  },
  {
    c: 1,
    o: 1,
    d: 2,
    s: [
      [1, 3],
      [0, 1, 3],
      [0, 1, 3],
      [0, 2, 3],
      [1, 3, 4],
      [1, 3],
    ],
  },
  {
    c: 1,
    o: 3,
    d: 4,
    s: [
      [0, 1, 3],
      [0, 2, 3],
      [0, 2, 3],
      [0, 2],
      [0, 1, 3],
      [0, 1, 3],
    ],
  },
  {
    c: 2,
    o: 1,
    d: 2,
    s: [
      [1, 3, 4],
      [1, 3],
      [0, 1, 3],
      [0, 1, 3],
      [1, 3, 4],
      [1, 3, 4],
    ],
  },
];
const place = (maj, p0) => {
  for (const p of [p0, p0 - 1, p0 + 1])
    for (let i = 0; i < 5; i++)
      if (md(OPEN[F[i].c] + p + F[i].o - maj) === 0) return { i, p };
};
const placeForma = (i, maj, p0) => {
  if (
    !Number.isInteger(i) ||
    i < 0 ||
    i >= F.length ||
    !Number.isInteger(maj) ||
    maj < 0 ||
    maj > 11 ||
    !Number.isInteger(p0) ||
    p0 < 0 ||
    p0 > 24
  )
    throw new RangeError("Forma ou região inválida");
  const { c, o } = F[i];
  const primeiraPosicao = md(maj - OPEN[c] - o);
  const posicoes = [];
  for (let p = primeiraPosicao; p <= 20; p += 12)
    posicoes.push(p);
  if (!posicoes.length)
    throw new RangeError(`Sem posição para a forma ${i + 1}`);
  const p = posicoes.reduce((melhor, atual) =>
    Math.abs(atual - p0) < Math.abs(melhor - p0) ||
    (Math.abs(atual - p0) === Math.abs(melhor - p0) && atual < melhor)
      ? atual
      : melhor,
  );
  return { i, p };
};
const notes = (i, p, key, mode) => {
  const out = [];
  F[i].s.forEach((a, s) =>
    a.forEach((o) => {
      let st = s,
        of = o,
        g = md(OPEN[s] + p + o - key);
      if (
        ((mode === "h" || mode === "m") && g === 10) ||
        (mode === "m" && g === 8)
      ) {
        of++;
        g++;
      }
      if (of > 4) {
        if (s === OPEN.length - 1) return;
        of -= OPEN[s + 1] - OPEN[s];
        st = s + 1;
      }
      out.push({ s: st, f: p + of, of, g, m: OPEN[st] + p + of });
    }),
  );
  return out.sort((a, b) => a.m - b.m);
};
const posicoesDaNota = (nota, primeiraCasa, quantidade) => {
  if (
    !Number.isInteger(nota) ||
    nota < 0 ||
    nota > 11 ||
    !Number.isInteger(primeiraCasa) ||
    primeiraCasa < 0 ||
    !Number.isInteger(quantidade) ||
    quantidade < 1
  )
    throw new RangeError("Nota ou região do braço inválida");
  const out = [];
  OPEN.forEach((aberta, s) => {
    for (let f = primeiraCasa; f < primeiraCasa + quantidade; f++) {
      const m = aberta + f;
      if (md(m) === nota) out.push({ s, f, m });
    }
  });
  return out;
};
const PENTATONICA = {
  M: [0, 2, 4, 7, 9],
  n: [0, 3, 5, 7, 10],
};
const pentatonica = (ns, mode) => {
  const graus = PENTATONICA[mode];
  if (!graus) throw new RangeError(`Modo pentatônico inválido: ${mode}`);
  return ns.filter((n) => graus.includes(md(n.g)));
};
const sequenciaVaiTresVoltaUm = (ns, inicio = 0) => {
  if (!Number.isInteger(inicio) || inicio < 0 || inicio + 2 >= ns.length)
    throw new RangeError("O início precisa ter três notas disponíveis");
  const sequencia = [];
  for (let i = inicio; i + 2 < ns.length; i++)
    sequencia.push(...ns.slice(i, i + 3));
  return sequencia;
};
const KM = ["C", "D♭", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"],
  Km = ["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "G♯", "A", "B♭", "B"];
const PT = {
    C: "Dó",
    D: "Ré",
    E: "Mi",
    F: "Fá",
    G: "Sol",
    A: "Lá",
    B: "Si",
  },
  pt = (n) => PT[n[0]] + n.slice(1),
  L = "CDEFGAB",
  LP = [0, 2, 4, 5, 7, 9, 11];
const MN = {
  M: "maior",
  n: "menor natural",
  h: "menor harmônica",
  m: "menor melódica",
};
const DEG = {
  M: { 0: "1", 2: "2", 4: "3", 5: "4", 7: "5", 9: "6", 11: "7" },
  x: {
    0: "1",
    2: "2",
    3: "♭3",
    5: "4",
    7: "5",
    8: "♭6",
    9: "6",
    10: "♭7",
    11: "7",
  },
};
const nome = (k, mode) => (mode === "M" ? KM : Km)[k];
const spell = (k, mode, g) => {
  const n = nome(k, mode),
    d = +DEG[mode === "M" ? "M" : "x"][g].replace("♭", "") - 1,
    li = (L.indexOf(n[0]) + d) % 7;
  const a = md(k + g - LP[li] + 6) - 6;
  return L[li] + (a > 0 ? "♯".repeat(a) : "♭".repeat(-a));
};
export {
  OPEN,
  md,
  F,
  place,
  placeForma,
  notes,
  posicoesDaNota,
  PENTATONICA,
  pentatonica,
  sequenciaVaiTresVoltaUm,
  KM,
  Km,
  PT,
  pt,
  MN,
  DEG,
  nome,
  spell,
};
