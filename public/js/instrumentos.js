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
  return inst;
}

export function instrumento(id = INSTRUMENTO_PADRAO) {
  const inst = INSTRUMENTOS[id];
  if (!inst) throw new RangeError(`Instrumento desconhecido: ${id}`);
  return validarInstrumento(inst);
}
