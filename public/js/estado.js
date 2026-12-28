import { B } from "./bases.js";
import { R } from "./ritmos.js";
import { ROTINA_PADRAO, rotinaValida } from "./rotinas.js";
const D = {
    key: 0,
    mode: "M",
    casa: 6,
    tecladoRegistro: 48,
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
    rotina: ROTINA_PADRAO,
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
  if (!rotinaValida(S.rotina)) S.rotina = ROTINA_PADRAO;
  if (![36, 48, 60, 72].includes(S.tecladoRegistro))
    S.tecladoRegistro = D.tecladoRegistro;
};
export { D, S, save, load };
