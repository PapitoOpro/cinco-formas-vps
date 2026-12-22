// Configuração de instrumentos de cordas: afinação, rótulos e extensão do braço.
// Sem DOM, testável no Node. A afinação lista as cordas da mais grave (6ª) à mais aguda (1ª),
// em números MIDI das cordas soltas.
export const INSTRUMENTOS = {
  guitarra: {
    id: "guitarra",
    nome: "Guitarra",
    afinacao: [40, 45, 50, 55, 59, 64],
    rotulos: ["E", "A", "D", "G", "B", "e"],
    casas: 24,
    // Cinco formas da escala maior: c/o = corda e casa (relativa) da tônica, d = dedo,
    // s = casas relativas usadas em cada corda. Digitações próprias da guitarra.
    formas: [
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
],
    // Moldes móveis de acorde: casa relativa à raiz, da corda mais grave à mais aguda.
    moldesAcorde: {
  maj7: { 0: [0, null, 1, 1, 0, null], 1: [null, 0, 2, 1, 2, null] },
  m7: { 0: [0, null, 0, 0, 0, null], 1: [null, 0, 2, 0, 1, null] },
  7: { 0: [0, null, 0, 1, 0, null], 1: [null, 0, -1, 0, -2, null] },
  "m7♭5": { 0: [0, null, 0, 0, -1, null], 1: [null, 0, 1, 0, 1, null] },
},
  },
};
export const INSTRUMENTO_PADRAO = "guitarra";

export function validarInstrumento(inst) {
  const { afinacao, rotulos, casas } = inst ?? {};
  if (
    !Array.isArray(afinacao) ||
    afinacao.length < 4 ||
    afinacao.length > 8 ||
    !afinacao.every((m) => Number.isInteger(m) && m >= 0 && m <= 127) ||
    afinacao.some((m, i) => i > 0 && m <= afinacao[i - 1])
  )
    throw new RangeError("Afinação inválida: 4 a 8 cordas, da mais grave à mais aguda");
  if (!Array.isArray(rotulos) || rotulos.length !== afinacao.length)
    throw new RangeError("Cada corda precisa de um rótulo");
  if (!Number.isInteger(casas) || casas < 12 || casas > 36)
    throw new RangeError("Número de casas inválido");
  const n = afinacao.length;
  for (const f of inst.formas ?? [])
    if (!Array.isArray(f.s) || f.s.length !== n || !Number.isInteger(f.c) || f.c < 0 || f.c >= n)
      throw new RangeError("Forma incompatível com o número de cordas");
  for (const moldes of Object.values(inst.moldesAcorde ?? {}))
    for (const m of Object.values(moldes))
      if (!Array.isArray(m) || m.length !== n)
        throw new RangeError("Molde de acorde incompatível com o número de cordas");
  return inst;
}

export function instrumento(id = INSTRUMENTO_PADRAO) {
  const inst = INSTRUMENTOS[id];
  if (!inst) throw new RangeError(`Instrumento desconhecido: ${id}`);
  return validarInstrumento(inst);
}
