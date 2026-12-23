import { karplus, palhetada } from "./corda.js";
import { carregar, golpe, notaBaixo } from "./amostras.js";
export let ac,
  bus = {};
let noise,
  tos = [];
const vol = (S) => {
  for (const k of "dbck")
    if (bus[k])
      bus[k].gain.setTargetAtTime(
        (S["v_" + k] / 100) ** 1.5,
        ac.currentTime,
        0.02,
      );
};
function audio(S) {
  // iOS 17+: toca mesmo com o iPhone no modo silencioso
  try {
    if (navigator.audioSession) navigator.audioSession.type = "playback";
  } catch {}
  if (!ac) {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    const n = ac.createBuffer(1, ac.sampleRate, ac.sampleRate),
      a = n.getChannelData(0);
    for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
    noise = n;
  }
  ac.resume();
  carregar(ac); // sem esperar: até ficar pronto, toca o som sintetizado
  if (bus.out) bus.out.disconnect();
  const cp = ac.createDynamicsCompressor(),
    out = ac.createGain();
  out.gain.value = 0.9;
  out.connect(cp).connect(ac.destination);
  bus = { out };
  for (const k of "dbck") {
    bus[k] = ac.createGain();
    bus[k].gain.value = (S["v_" + k] / 100) ** 1.5;
    bus[k].connect(out);
  }
}
const env = (t, a, v, d, to) => {
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(v, t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  g.connect(to);
  return g;
};
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
const osc = (ty, f, t, d, to) => {
  const o = ac.createOscillator();
  o.type = ty;
  o.frequency.setValueAtTime(f, t);
  o.connect(to);
  o.start(t);
  o.stop(t + d + 0.05);
  return o;
};
const nz = (t, d, v, ty, f, q = 0.7) => {
  const s = ac.createBufferSource(),
    b = ac.createBiquadFilter();
  s.buffer = noise;
  b.type = ty;
  b.frequency.value = f;
  b.Q.value = q;
  s.connect(b).connect(env(t, 0.001, v, d, bus.d));
  s.start(t, Math.random() * 0.5);
  s.stop(t + d + 0.05);
};
const kick = (t, v = 0.9, f = 130, d = 0.22) =>
  osc(
    "sine",
    f,
    t,
    d,
    env(t, 0.002, v, d, bus.d),
  ).frequency.exponentialRampToValueAtTime(48, t + 0.09);
const SINTE = {
  k: (t) => kick(t),
  u: (t) => kick(t, 1, 82, 0.45),
  s: (t) => {
    nz(t, 0.16, 0.5, "highpass", 1500);
    osc("triangle", 190, t, 0.1, env(t, 0.001, 0.4, 0.1, bus.d));
  },
  g: (t) => nz(t, 0.06, 0.12, "highpass", 1800),
  h: (t, a) => nz(t, 0.045, a ? 0.2 : 0.12, "highpass", 8000),
  // prato de condução: corpo do prato e ataque da baqueta
  y: (t, a) => {
    nz(t, 0.5, a ? 0.36 : 0.26, "bandpass", 5200, 0.9);
    nz(t, 0.06, a ? 0.16 : 0.1, "highpass", 9000);
  },
  // bumbo leve, tocado em todos os tempos no jazz
  f: (t) => kick(t, 0.38, 110, 0.18),
  r: (t) => {
    osc("triangle", 1700, t, 0.03, env(t, 0.001, 0.4, 0.03, bus.d));
    nz(t, 0.02, 0.2, "bandpass", 2500, 2);
  },
  x: (t, a) => nz(t, 0.05, a ? 0.14 : 0.06, "bandpass", 6500, 1),
};
// letra do ritmo -> amostra (a = tempo forte); r, x e outras ficam sintetizadas
const peca = (nome, v) => (t, a, f = 1) =>
  golpe(ac, bus.d, nome, t, (typeof v === "function" ? v(a) : v) * f);
const AMOSTRA = {
  k: peca("bumbo", 0.85),
  u: peca("tom_grave", 0.8),
  s: peca("caixa", 0.8),
  g: peca("caixa", 0.2),
  h: peca("chimbal", (a) => (a ? 0.7 : 0.4)),
  y: peca("prato", (a) => (a ? 0.75 : 0.5)),
  f: peca("bumbo", 0.3),
};
const HIT = Object.fromEntries(
  Object.entries(SINTE).map(([k, sint]) => [
    k,
    (t, a, f) => {
      if (!AMOSTRA[k]?.(t, a, f)) sint(t, a);
    },
  ]),
);
const keys = (m, t, d, v, dest = bus.c) => {
  d = Math.max(0.12, d);
  const g = env(t, 0.006, v, d + 0.12, dest),
    o = osc("sine", hz(m), t, d + 0.2, g),
    mg = ac.createGain();
  mg.gain.setValueAtTime(hz(m) * 1.4, t);
  mg.gain.exponentialRampToValueAtTime(
    hz(m) * 0.08,
    t + Math.min(d, 0.5) + 0.1,
  );
  mg.connect(o.frequency);
  osc("sine", hz(m), t, d + 0.2, mg);
};
// nota solta de piano elétrico (mesmo timbre do teclado da base)
const piano = (m, t, d, v = 0.22) => keys(m, t, d, v, bus.out);
const bass = (m, t, d, f = 1) => {
  // as amostras vão de Mi1 a Ré#2: toca uma oitava abaixo do sintetizado
  if (notaBaixo(ac, bus.b, m - 12, t, d, 0.8 * f)) return;
  const lp = ac.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 620;
  lp.connect(env(t, 0.008, 0.6, Math.max(0.12, d), bus.b));
  osc("triangle", hz(m), t, d + 0.1, lp);
  osc("sine", hz(m), t, d + 0.1, lp);
};
const click = (t, f) =>
  osc("square", f, t, 0.03, env(t, 0.001, 0.35, 0.03, bus.k));
const cordas = new Map();
const buffer = (m) => {
  let b = cordas.get(m);
  if (!b) {
    b = ac.createBuffer(1, Math.floor(ac.sampleRate * 3), ac.sampleRate);
    b.copyToChannel(karplus(hz(m), ac.sampleRate, 3), 0);
    cordas.set(m, b);
  }
  return b;
};
// nota de corda dedilhada; d = quando o dedo/mão abafa a corda
const tone = (m, t, d, v = 0.5, dest = bus.out) => {
  const s = ac.createBufferSource(),
    g = ac.createGain();
  s.buffer = buffer(m);
  g.gain.setValueAtTime(v, t);
  g.gain.setValueAtTime(v, t + Math.max(0.05, d));
  g.gain.setTargetAtTime(0, t + Math.max(0.05, d), 0.05);
  s.connect(g).connect(dest);
  s.start(t);
  s.stop(t + Math.max(0.05, d) + 0.4);
};
// acorde palhetado; notas em midi do grave ao agudo
const strum = (notas, t, d, v = 0.5, baixo = true, dest = bus.out) =>
  palhetada(notas, { baixo, v }).forEach((n) =>
    tone(n.m, t + n.dt, d, n.v, dest),
  );
const later = (t, f) => {
  const id = setTimeout(
    () => {
      tos = tos.filter((x) => x !== id);
      f();
    },
    Math.max(0, (t - ac.currentTime) * 1000),
  );
  tos.push(id);
};
const silenciar = () => {
  tos.forEach(clearTimeout);
  tos = [];
  if (bus.out) bus.out.gain.setTargetAtTime(0, ac.currentTime, 0.015);
};
export {
  vol,
  audio,
  env,
  hz,
  osc,
  HIT,
  keys,
  bass,
  click,
  tone,
  piano,
  strum,
  later,
  silenciar,
};
