// Corda dedilhada (Karplus-Strong com afinação fracionária). Sem DOM, testável no Node.
// Devolve as amostras de uma nota; o áudio só precisa tocar o buffer.
export function dedilhada(freq, sr, seg = 1.5, suave = 0.55) {
  const n = Math.floor(sr * seg),
    saida = new Float32Array(n),
    atraso = sr / freq - 0.5, // a média de duas amostras já atrasa meia amostra
    N = Math.floor(atraso),
    frac = atraso - N,
    C = (1 - frac) / (1 + frac), // all-pass: acerta a fração e mantém a afinação
    linha = new Float32Array(N);
  let semente = (12345 + Math.round(freq * 10)) >>> 0;
  const rnd = () => {
    semente = (Math.imul(semente, 1664525) + 1013904223) >>> 0;
    return (semente / 4294967296) * 2 - 1;
  };
  // palhetada macia: ruído suavizado, para não soar como chiado
  let a = 0;
  for (let i = 0; i < N; i++) {
    a = a * suave + rnd() * (1 - suave);
    linha[i] = a;
  }
  const perda = 0.9965;
  let idx = 0,
    antes = 0,
    entrada = 0,
    ap = 0,
    pico = 0;
  for (let i = 0; i < n; i++) {
    const y = linha[idx];
    saida[i] = y;
    const media = ((y + antes) / 2) * perda;
    antes = y;
    const novo = C * media + entrada - C * ap;
    entrada = media;
    ap = novo;
    linha[idx] = novo;
    idx = (idx + 1) % N;
    const m = Math.abs(y);
    if (m > pico) pico = m;
  }
  if (pico > 0) for (let i = 0; i < n; i++) saida[i] /= pico;
  // fim suave, sem estalo
  const f = Math.min(n, Math.floor(sr * 0.04));
  for (let i = 0; i < f; i++) saida[n - 1 - i] *= i / f;
  return saida;
}
