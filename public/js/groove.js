// Swing e humanização do acompanhamento. Funções puras: recebem `rnd` para testar.

// Atraso médio (s) de cada peça em relação à grade: quem "senta atrás" (caixa,
// baixo, acordes) vem depois; chimbal e prato ficam na frente. Todos >= 0.
const ATRASO = { k: 0, u: 0.004, s: 0.012, g: 0.014, h: 0, y: 0.002, f: 0.002, r: 0.006, x: 0, b: 0.007, c: 0.01 };
const JITTER = { k: 0.003, u: 0.004, s: 0.005, g: 0.006, h: 0.004, y: 0.003, f: 0.004, r: 0.004, x: 0.004, b: 0.004, c: 0.006 };

// Instante real de um golpe da peça `p`; nunca antes de `agora`.
export function quando(t, p, agora = 0, rnd = Math.random, hum = 1) {
  return Math.max(agora, t + hum * ((ATRASO[p] ?? 0) + (JITTER[p] ?? 0) * rnd()));
}

// Razão do swing do jazz (longa:curta): 2:1 até 120 bpm, tendendo a 1,4:1 em andamentos rápidos.
export const razaoSwing = (bpm) => Math.max(1.4, Math.min(2, 2 - ((bpm - 120) * 0.6) / 140));

// Deslocamento (s) do passo `i`: swing de colcheia no jazz (grade de 12) e swing leve de
// semicolcheia nos ritmos com `sw` (fração do passo aplicada aos passos ímpares).
export function deslocamento(rr, i, bt, dt, bpm) {
  if (rr.jz && i % bt === 2) {
    const r = razaoSwing(bpm);
    return dt * bt * (r / (r + 1) - 2 / 3);
  }
  if (rr.sw && i % 2 === 1) return rr.sw * dt;
  return 0;
}

// Fator de intensidade (~0,8 a 1,15): cabeça do compasso, tempos, nota de passagem e acaso.
export function forca(p, i, bt, rr, rnd = Math.random, hum = 1) {
  let f = 1;
  if (i === 0) f *= 1.06;
  else if (i % bt !== 0) f *= p === "h" || p === "x" ? 0.88 : 1;
  if (rr.jz && i % bt === 2 && p === "y") f *= 0.82; // nota "e" do prato é mais leve
  return Math.max(0.5, f * (1 + hum * (rnd() - 0.5) * 0.18));
}
