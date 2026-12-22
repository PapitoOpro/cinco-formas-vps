// Sequenciador: agenda os passos de cada ritmo e troca acordes e tons.
import { md } from "./escala.js";
import { formaDaRegiao, midis } from "./acordes.js";
import { Q, build } from "./bases.js";
import { R } from "./ritmos.js";
import { quando, deslocamento, forca } from "./groove.js";
import { S } from "./estado.js";
import { batida } from "./movimento.js";
import {
  ac,
  bus,
  audio,
  env,
  osc,
  HIT,
  keys,
  strum,
  bass,
  click,
  later,
  silenciar,
} from "./audio.js";
const $ = (i) => document.getElementById(i);
let pl = null,
  timer,
  lock,
  draw = () => {};
const tocando = () => pl;
const ligar = (f) => (draw = f);
const low = (pc) => 36 + md(pc - 4) + 4,
  pulso = (n) => {
    [...$("pulso").children].forEach((e, i) =>
      e.classList.toggle("on", i === n),
    );
    batida(n);
  };
function stop() {
  clearInterval(timer);
  silenciar();
  if (pl) S.key = pl.show ?? S.key;
  pl = null;
  pulso(-1);
  if (lock) {
    lock.release().catch(() => {});
    lock = null;
  }
}
// agenda um passo por vez; troca de tom só na virada do compasso
function step() {
  const r = R[S.ritmo],
    sp = ((60 / S.bpm) * 4) / pl.q,
    t = pl.t;
  if (pl.i === 0) {
    if (pl.q !== r.q) pl.q = r.q;
    pl.r = r;
  }
  const rr = pl.r,
    q = pl.q,
    dt = ((60 / S.bpm) * 4) / q,
    i = pl.i,
    bt = q / 4;
  if (pl.intro) {
    if (i % bt === 0) {
      osc(
        "square",
        i ? 1000 : 1500,
        t,
        0.03,
        env(t, 0.001, 0.25, 0.03, bus.out),
      );
      later(t, () => pulso(i / bt));
    }
  } else {
    if (i === 0) {
      if (pl.want != null) {
        pl.ton = pl.want;
        pl.want = null;
      }
      if (pl.novo) {
        pl.novo = 0;
        pl.b = 0;
      }
      pl.cs = build(S.base, pl.ton);
      pl.fr = S.base;
      if (pl.b >= pl.cs.length) pl.b = 0;
      const c = pl.cs[pl.b],
        b = pl.b,
        ton = pl.ton,
        ch = pl.cs;
      later(t, () => {
        if (!pl) return;
        Object.assign(pl, { on: c, bar: b, show: ton, ch });
        draw();
      });
    }
    const c = pl.cs[pl.b],
      prox = pl.cs[(pl.b + 1) % pl.cs.length];
    const sh = deslocamento(rr, i, bt, dt, S.bpm),
      qd = (p) => quando(t + sh, p, ac.currentTime);
    for (const k in HIT)
      if (rr[k] && rr[k].includes(i))
        HIT[k](qd(k), i % bt === 0, forca(k, i, bt, rr));
    for (const [s, n, d] of rr.b)
      if (s === i) {
        const o = low(c.r),
          nx = low(prox.r);
        bass(
          n === "R"
            ? o
            : n === "8"
              ? o + 12
              : n === "A"
                ? nx - 1
                : o + Q[c.q][n === "3" ? 1 : 2],
          qd("b"),
          d * dt,
          forca("b", i, bt, rr),
        );
      }
    for (const [s, d] of rr.c)
      if (s === i) {
        const ms = midis(formaDaRegiao(c.r, c.q, S.casa, c.k, c.m)),
          tc = qd("c"),
          fc = forca("c", i, bt, rr);
        if (rr.p) ms.forEach((m, j) => keys(m, tc + j * 0.006, d * dt, 0.1 * fc));
        else {
          const baixo = i % (bt % 2 ? bt : bt / 2) === 0; // tempo/contratempo
          strum(ms.sort((a, b) => a - b), tc, d * dt, 0.3 * fc, baixo, bus.c);
        }
      }
    if (i % bt === 0) {
      if (rr.met)
        osc(
          "square",
          i ? 1000 : 1500,
          t,
          0.03,
          env(t, 0.001, 0.35, 0.03, bus.out),
        );
      else click(t, i ? 1000 : 1500);
      later(t, () => pulso(i / bt));
    }
  }
  pl.t += dt;
  if (++pl.i >= q) {
    pl.i = 0;
    if (pl.intro) pl.intro = false;
    else if (++pl.b >= pl.cs.length) {
      pl.b = 0;
      pl.v++;
      if (S.mod !== "0" && pl.v % S.cada === 0 && pl.want == null)
        pl.want =
          S.mod === "r"
            ? md(pl.ton + 1 + Math.floor(Math.random() * 11))
            : md(pl.ton + +S.mod);
    }
  }
}
function play() {
  stop();
  audio(S);
  const r = R[S.ritmo];
  pl = {
    t: ac.currentTime + 0.12,
    i: 0,
    b: 0,
    v: 0,
    ton: S.key,
    show: S.key,
    intro: true,
    q: r.q,
    r,
    on: null,
  };
  draw();
  timer = setInterval(() => {
    if (ac.currentTime - pl.t > 0.5) pl.t = ac.currentTime + 0.05;
    const a = ac.currentTime + (document.hidden ? 1.6 : 0.18);
    while (pl && pl.t < a) step();
  }, 30);
  try {
    navigator.wakeLock
      ?.request("screen")
      .then((l) => {
        if (pl) lock = l;
        else l.release();
      })
      .catch(() => {});
  } catch {}
}
export { tocando, ligar, stop, play };
