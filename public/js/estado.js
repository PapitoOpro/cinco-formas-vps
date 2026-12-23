import { B } from "./bases.js";
import { R } from "./ritmos.js";
const D = {
    key: 0,
    mode: "M",
    casa: 6,
    rot: "d",
    base: 0,
    ritmo: 0,
    bpm: 90,
    mod: "0",
    cada: 1,
    v_d: 25,
    v_b: 20,
    v_c: 65,
    v_k: 0,
    acordes: false,
    palcoMin: false,
  },
  S = { ...D };
const save = () => {
  try {
    localStorage.setItem("cf2", JSON.stringify(S));
  } catch {}
};
const load = (o) => {
  if (!o) return;
  for (const k in D) if (typeof o[k] === typeof D[k]) S[k] = o[k];
  if (!B[S.base]) S.base = 0;
  if (!R[S.ritmo]) S.ritmo = 0;
};
export { D, S, save, load };
