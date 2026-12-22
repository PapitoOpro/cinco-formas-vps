// Bases (progressões) e acordes. Sem DOM, testável no Node.
import { md, spell } from "./escala.js";
const Q = {
  maj7: [0, 4, 7, 11],
  m7: [0, 3, 7, 10],
  7: [0, 4, 7, 10],
  "m7♭5": [0, 3, 6, 10],
};
// acorde: [semitons da tônica, tipo, tônica da escala (semitons), escala]
const B = [
  {
    n: "1-6-2-5",
    f: "M",
    c: [
      [0, "maj7", 0, "M"],
      [9, "m7", 0, "M"],
      [2, "m7", 0, "M"],
      [7, "7", 0, "M"],
    ],
  },
  {
    n: "2-5-1",
    f: "M",
    c: [
      [2, "m7", 0, "M"],
      [7, "7", 0, "M"],
      [0, "maj7", 0, "M"],
      [0, "maj7", 0, "M"],
    ],
  },
  {
    n: "1-5-6-4",
    f: "M",
    c: [
      [0, "maj7", 0, "M"],
      [7, "7", 0, "M"],
      [9, "m7", 0, "M"],
      [5, "maj7", 0, "M"],
    ],
  },
  {
    n: "1-4",
    f: "M",
    c: [
      [0, "maj7", 0, "M"],
      [0, "maj7", 0, "M"],
      [5, "maj7", 0, "M"],
      [5, "maj7", 0, "M"],
    ],
  },
  {
    n: "Três tons: 1, 4 e 6",
    f: "M",
    c: [0, 5, 9].flatMap((k) => [
      [k, "maj7", k, "M"],
      [(k + 9) % 12, "m7", k, "M"],
      [(k + 2) % 12, "m7", k, "M"],
      [(k + 7) % 12, "7", k, "M"],
    ]),
  },
  {
    n: "Blues de 12 compassos",
    f: "M",
    c: [0, 5, 0, 0, 5, 5, 0, 0, 7, 5, 0, 7].map((r) => [
      r,
      "7",
      (r + 5) % 12,
      "M",
    ]),
  },
  {
    n: "1-4-1-5, três escalas",
    f: "n",
    c: [
      [0, "m7", 0, "n"],
      [5, "7", 0, "m"],
      [0, "m7", 0, "n"],
      [7, "7", 0, "h"],
    ],
  },
  {
    n: "2-5-1 menor",
    f: "n",
    c: [
      [2, "m7♭5", 0, "n"],
      [7, "7", 0, "h"],
      [0, "m7", 0, "n"],
      [0, "m7", 0, "n"],
    ],
  },
  {
    n: "1-♭6-♭3-♭7",
    f: "n",
    c: [
      [0, "m7", 0, "n"],
      [8, "maj7", 0, "n"],
      [3, "maj7", 0, "n"],
      [10, "7", 0, "n"],
    ],
  },
  { n: "Um acorde menor", f: "n", c: [[0, "m7", 0, "n"]] },
];
const build = (b, t) =>
  B[b].c.map(([r, q, k, m]) => {
    const R = md(t + r),
      K = md(t + k);
    return {
      r: R,
      q,
      k: K,
      m,
      n: spell(K, m, md(R - K)) + q,
      gt: [md(R + Q[q][1]), md(R + Q[q][3])],
    };
  });
export { Q, B, build };
