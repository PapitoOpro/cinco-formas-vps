// Exemplos sonoros das seções de teoria. Usam o mesmo som do app (cordas dedilhadas).
import { ac, audio, keys, tone } from "./audio.js";
import { forma, midis } from "./acordes.js";
import { S } from "./estado.js";

const CASA = 5,
  acorde = (r, q, t, d) =>
    midis(forma(r, q, CASA)).forEach((m, j) => keys(m, t + j * 0.02, d, 0.13));

// corda Sol solta = 55; o número é a casa
const ALVO = [
    [6, 5],
    [4, 5],
    [7, 6, 5],
    [3, 4, 5],
    [6, 3, 4, 5],
  ],
  PASSO = 0.34,
  GUIA = [
    { de: [2, "m7", 72], para: [7, "7", 71] }, // Dm7 -> G7: Dó (7ª) -> Si (3ª)
    { de: [7, "7", 77], para: [0, "maj7", 76] }, // G7 -> Cmaj7: Fá (7ª) -> Mi (3ª)
  ],
  // Ré menor: natural, harmônica e melódica (graus em semitons a partir do Ré)
  MENOR = [
    [0, 2, 3, 5, 7, 8, 10, 12],
    [0, 2, 3, 5, 7, 8, 11, 12],
    [0, 2, 3, 5, 7, 9, 11, 12],
  ];

// Toca o exemplo e devolve a duração em segundos, para o botão acender.
export function exemplo(tipo, i) {
  audio(S);
  const t0 = ac.currentTime + 0.1;
  if (tipo === "alvo") {
    const fr = ALVO[i];
    acorde(9, "m7", t0, fr.length * PASSO + 1.3); // Am7 de fundo
    fr.forEach((f, j) =>
      tone(
        55 + f,
        t0 + 0.05 + j * PASSO,
        j === fr.length - 1 ? 1.2 : PASSO * 1.1,
      ),
    );
    return fr.length * PASSO + 1.4;
  }
  if (tipo === "guia") {
    const { de, para } = GUIA[i];
    acorde(de[0], de[1], t0, 1.4);
    tone(de[2], t0 + 0.05, 1.3);
    acorde(para[0], para[1], t0 + 1.5, 1.8);
    tone(para[2], t0 + 1.55, 1.6);
    return 3.4;
  }
  const g = MENOR[i];
  acorde(2, "m7", t0, g.length * 2 * 0.28 + 0.6);
  const seq = [...g, ...g.slice(0, -1).reverse()];
  seq.forEach((s, j) =>
    tone(62 + s, t0 + 0.05 + j * 0.28, j === g.length - 1 ? 0.6 : 0.3),
  );
  return seq.length * 0.28 + 0.9;
}
