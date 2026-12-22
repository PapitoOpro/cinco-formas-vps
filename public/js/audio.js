import { dedilhada } from "./corda.js";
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
  if (bus.out) bus.out.disconnect();
  const cp = ac.createDynamicsCompressor(),
    out = ac.createGain();
  out.gain.value = 0.9;
  out.connect(cp).connect(ac.destination);
  bus = { out };
  const sala = ac.createConvolver(),
    molhado = ac.createGain();
  sala.buffer = respostaSala();
  molhado.gain.value = 0.16;
  out.connect(sala).connect(molhado).connect(cp);
  for (const k of "dbck") {
    bus[k] = ac.createGain();
    bus[k].gain.value = (S["v_" + k] / 100) ** 1.5;
    bus[k].connect(out);
  }
}
let ir;
const respostaSala = () => {
  if (ir) return ir;
  const n = Math.floor(ac.sampleRate * 1.1);
  ir = ac.createBuffer(2, n, ac.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = ir.getChannelData(c);
    for (let i = 0; i < n; i++)
      d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2.6;
  }
  return ir;
};
// uma corda dedilhada por nota, calculada uma vez e guardada
const cordas = new Map();
const corda = (m) => {
  if (!cordas.has(m)) {
    const x = dedilhada(hz(m), ac.sampleRate, 1.5),
      b = ac.createBuffer(1, x.length, ac.sampleRate);
    b.copyToChannel(x, 0);
    cordas.set(m, b);
  }
  return cordas.get(m);
};
const dedilhar = (m, t, d, v, to) => {
  const s = ac.createBufferSource(),
    g = ac.createGain(),
    fim = t + Math.max(0.15, d);
  s.buffer = corda(m);
  g.gain.setValueAtTime(v, t);
  g.gain.setValueAtTime(v, fim);
  g.gain.exponentialRampToValueAtTime(0.0001, fim + 0.14);
  s.connect(g).connect(to);
  s.start(t);
  s.stop(fim + 0.18);
};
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
const HIT = {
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
// acordes e baixo: cordas de violão/guitarra; o volume vem do controle de cada instrumento
const keys = (m, t, d, v) => dedilhar(m, t, d, v * 1.8, bus.c);
const bass = (m, t, d) => {
  const lp = ac.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 800;
  lp.connect(bus.b);
  dedilhar(m, t, d, 0.6, lp);
};
const click = (t, f) =>
  osc("square", f, t, 0.03, env(t, 0.001, 0.35, 0.03, bus.k));
const tone = (m, t, d) => dedilhar(m, t, d, 0.5, bus.out);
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
  later,
  silenciar,
};
