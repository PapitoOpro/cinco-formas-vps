// Corda dedilhada (Karplus-Strong) e plano de palhetada. Sem Web Audio: testável em Node.

const semente = (s) => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32) * 2 - 1;

// Gera `seg` segundos de uma corda afinada em `freq` Hz.
// `brilho` (0..1): quanto da palhetada fica aguda; `sustain` (0..1): duração do decaimento.
export function karplus(freq, sr, seg, brilho = 0.6, sustain = 0.996) {
  if (!(freq > 0) || !(sr > 0) || !(seg > 0)) throw new RangeError("karplus: parâmetros inválidos");
  const out = new Float32Array(Math.floor(sr * seg)),
    atraso = Math.max(2, sr / freq - 0.5), // o filtro de média atrasa meia amostra
    n0 = Math.ceil(atraso) + 1,
    rnd = semente(Math.round(freq * 1000) + 1),
    a = 0.15 + 0.8 * brilho; // passa-baixa de 1 polo na excitação
  let y = 0,
    soma = 0;
  for (let n = 0; n < Math.min(n0, out.length); n++) {
    y += a * (rnd() - y);
    out[n] = y;
    soma += y;
  }
  const dc = soma / n0;
  for (let n = 0; n < Math.min(n0, out.length); n++) out[n] -= dc;
  let pico = 1e-6;
  for (let n = 0; n < Math.min(n0, out.length); n++) pico = Math.max(pico, Math.abs(out[n]));
  for (let n = 0; n < Math.min(n0, out.length); n++) out[n] /= pico;
  const inteiro = Math.floor(atraso),
    frac = atraso - inteiro;
  for (let n = n0; n < out.length; n++) {
    // lê o passado em n - atraso (interpolação linear) e suaviza com média de 2 pontos
    const p = (k) => out[n - k] * (1 - frac) + out[n - k - 1] * frac;
    out[n] = sustain * 0.5 * (p(inteiro) + p(inteiro + 1));
  }
  return out;
}

// Ordem, atraso e intensidade de cada corda numa palhetada.
// notas: midis do grave ao agudo. baixo=true: do grave ao agudo; false: inverso.
export function palhetada(notas, { baixo = true, rnd = Math.random, tempo = 0.024, v = 0.5 } = {}) {
  const ordem = baixo ? [...notas] : [...notas].reverse();
  let dt = 0;
  return ordem.map((m, i) => {
    if (i) dt += tempo * (0.65 + 0.7 * rnd());
    const forca = v * (baixo ? 1 : 0.85) * (1 - 0.06 * i) * (0.9 + 0.2 * rnd());
    return { m, dt, v: forca };
  });
}
