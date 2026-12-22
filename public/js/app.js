import { md, F, place, notes, KM, pt, MN, nome } from "./escala.js";
import { B, build } from "./bases.js";
import { R } from "./ritmos.js";
import { D, S, save, load } from "./estado.js";
import { board, paint, PALCO } from "./braco.js";
import { revelar } from "./movimento.js";
import { formasNaRegiao, diagrama, regiao } from "./acordes.js";
import { exemplo } from "./exemplos.js";
import { ac, vol, audio, tone, later } from "./audio.js";
import { tocando, ligar, stop, play } from "./sequenciador.js";
const $ = (i) => document.getElementById(i);
let cur = [];
const pintar = (g) => paint(S, cur, tocando(), g);
$("tons").innerHTML = KM.map((_, k) => `<button data-k="${k}"></button>`).join(
  "",
);
const og = (f, t) =>
  `<optgroup label="${t}">${B.map((b, i) => (b.f === f ? `<option value="${i}">${b.n}</option>` : "")).join("")}</optgroup>`;
$("base").innerHTML = og("M", "Tom maior") + og("n", "Tom menor");
$("ritmo").innerHTML = R.map(
  (r, i) => `<option value="${i}">${r.n}</option>`,
).join("");
let seqHtml = "";
// Formas do acorde atual dentro da região em que a escala está sendo tocada.
let vozesHtml = "";
let sel = null; // acorde escolhido na barra; null = o painel acompanha a base
function vozes(ac) {
  let h = "";
  if (S.acordes && ac) {
    const { lo, hi } = regiao(S.casa, ac.k, ac.m),
      lista = formasNaRegiao(ac.r, ac.q, lo, hi).slice(0, 6);
    h = `<p class="vozes-t"><b>${ac.n}</b> nas casas ${lo} a ${hi}</p><div class="vozes-g">${lista.map((f) => `<figure>${diagrama(f)}</figure>`).join("")}</div>`;
  }
  if (h !== vozesHtml) $("vozes").innerHTML = vozesHtml = h;
}
function draw() {
  const c = tocando() && tocando().on,
    ton = c ? tocando().show : S.key,
    v = c ? { key: c.k, mode: c.m } : S,
    maj = v.mode === "M" ? v.key : md(v.key + 3),
    { i, p } = place(maj, S.casa),
    f = B[S.base].f;
  cur = notes(i, p, v.key, v.mode);
  [...$("tons").children].forEach((b, k) => {
    const n = nome(k, f);
    b.textContent = n + (f === "n" ? "m" : "");
    b.setAttribute("aria-pressed", k === ton);
    b.classList.toggle("pendente", !!tocando() && tocando().want === k);
    b.setAttribute("aria-label", pt(n) + (f === "n" ? " menor" : " maior"));
  });
  const d = p - S.casa;
  $("pos").textContent =
    `${c ? c.n + ": " : ""}${pt(nome(v.key, v.mode))} ${MN[v.mode]}, forma ${i + 1}, ${d ? (d < 0 ? "uma casa para trás" : "uma casa para a frente") : "sem mover a mão"}${tocando() && tocando().want != null ? ` · próximo: ${pt(nome(tocando().want, f))}` : ""}`;
  const ch = c ? tocando().ch : build(S.base, S.key),
    hx = ch
      .map(
        (a, j) =>
          `<button type="button" class="ac" data-j="${j}">${a.n}</button>`,
      )
      .join("");
  if (hx !== seqHtml) $("seq").innerHTML = seqHtml = hx;
  if (sel != null && sel >= ch.length) sel = null;
  vozes(sel != null ? ch[sel] : c || ch[0]);
  $("acordes").setAttribute("aria-pressed", S.acordes);
  $("acordes").textContent = S.acordes ? "Ocultar acordes" : "Mostrar acordes";
  [...$("seq").children].forEach((e, j) => {
    e.classList.toggle("on", !!c && j === tocando().bar);
    e.setAttribute("aria-pressed", sel === j);
  });
  for (const k in D) if ($(k)) $(k).value = S[k];
  $("casav").textContent = S.casa;
  $("bpmv").textContent = S.bpm;
  $("play").textContent = tocando() ? "Parar" : "Tocar base";
  $("play").classList.toggle("rodando", !!tocando());
  pintar();
}
const toggle = () => {
  if (tocando()) {
    stop();
    draw();
    save();
  } else play();
};
$("play").onclick = toggle;
addEventListener("keydown", (e) => {
  if (
    e.code === "Space" &&
    !e.target.closest("button,select,input,a,summary")
  ) {
    e.preventDefault();
    toggle();
  }
});
$("ouvir").onclick = () => {
  stop();
  draw();
  audio(S);
  const sq = [...cur, ...cur.slice(0, -1).reverse()],
    t0 = ac.currentTime + 0.1,
    st = 30 / S.bpm;
  sq.forEach((q, i) => {
    tone(q.m, t0 + i * st, st * 1.3);
    later(t0 + i * st, () => pintar(q));
  });
  later(t0 + sq.length * st, () => pintar());
};
$("tons").onclick = (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (tocando() && !tocando().intro) {
    tocando().want = +b.dataset.k;
    draw();
  } else {
    S.key = +b.dataset.k;
    if (tocando()) tocando().ton = tocando().show = S.key;
    draw();
  }
  save();
};
let taps = [],
  tapTimer;
$("tap").onclick = () => {
  const n = performance.now(),
    bt = $("tap");
  if (n - taps[taps.length - 1] > 2000) taps = [];
  taps.push(n);
  taps = taps.slice(-5);
  bt.classList.remove("batida");
  void bt.offsetWidth; // reinicia a animação
  bt.classList.add("batida");
  clearTimeout(tapTimer);
  tapTimer = setTimeout(() => (bt.textContent = "Bater tempo"), 2000);
  if (taps.length === 1) bt.textContent = "Continue batendo";
  if (taps.length > 1) {
    S.bpm = Math.min(
      220,
      Math.max(40, Math.round((60000 * (taps.length - 1)) / (n - taps[0]))),
    );
    bt.textContent = `${S.bpm} bpm`;
    draw();
    save();
  }
};
const on = (id, f, ev = "onchange") =>
  ($(id)[ev] = (e) => {
    f(e.target.value);
    save();
  });
on("base", (v) => {
  sel = null;
  S.base = +v;
  S.mode = B[S.base].f;
  if (tocando()) tocando().novo = 1;
  draw();
});
on("ritmo", (v) => (S.ritmo = +v));
on("mod", (v) => (S.mod = v));
on("cada", (v) => (S.cada = +v));
on("modo", (v) => {
  S.mode = v;
  const f = v === "M" ? "M" : "n";
  if (B[S.base].f !== f) {
    S.base = B.findIndex((b) => b.f === f);
    sel = null;
    if (tocando()) tocando().novo = 1;
  }
  draw();
});
on("rot", (v) => {
  S.rot = v;
  draw();
});
on(
  "casa",
  (v) => {
    S.casa = +v;
    draw();
  },
  "oninput",
);
on(
  "bpm",
  (v) => {
    S.bpm = +v;
    $("bpmv").textContent = v;
  },
  "oninput",
);
for (const k of "dbck")
  on(
    "v_" + k,
    (v) => {
      S["v_" + k] = +v;
      if (ac) vol(S);
    },
    "oninput",
  );
const PRE = [
  { key: 0, base: 0, ritmo: 0, bpm: 60, mod: "0", cada: 1, casa: 6 },
  { key: 7, base: 4, ritmo: 0, bpm: 70, mod: "0", cada: 1 },
  { key: 2, base: 6, ritmo: 3, bpm: 75, mod: "0", cada: 1 },
  { key: 0, base: 1, ritmo: 6, bpm: 90, mod: "5", cada: 2 },
];
document.querySelectorAll("[data-pre]").forEach(
  (b) =>
    (b.onclick = () => {
      stop();
      Object.assign(S, PRE[b.dataset.pre]);
      S.mode = B[S.base].f;
      draw();
      save();
      scrollTo({ top: 0 });
      $("play").focus({ preventScroll: true });
    }),
);
const CO = ["6ª", "5ª", "4ª"],
  EX = [
    [11, "Si"],
    [1, "Dó♯"],
    [4, "Mi"],
    [6, "Fá♯"],
    [9, "Lá"],
  ],
  T = ["33:29", "33:37", "33:37", "33:48", "33:48"];
$("formas").innerHTML = F.map(
  (f, i) =>
    `<div><h3>Forma ${i + 1}: ${EX[i][1]} maior</h3><svg id="f${i}" role="img" aria-label="Forma ${i + 1}, ${EX[i][1]} maior"></svg><p>Tônica com o dedo ${f.d} na ${CO[f.c]} corda, casa ${6 + f.o}.${f.s.some((a) => a.includes(4)) ? " O dedo 4 estica até a casa 10." : " Sem extensão."}</p></div>`,
).join("");
const small = () =>
  F.forEach((f, i) =>
    board($("f" + i), {
      ns: notes(i, 6, EX[i][0], "M"),
      lo: 6,
      n: 5,
      h: 200,
      lab: (q) => (q.of >= 4 ? 4 : q.of + 1),
      pal: PALCO,
    }),
  );
$("men").innerHTML = [
  ["Natural", "1 2 ♭3 4 5 ♭6 ♭7", []],
  ["Harmônica", "1 2 ♭3 4 5 ♭6 7", [6]],
  ["Melódica", "1 2 ♭3 4 5 6 7", [5, 6]],
]
  .map(
    ([n, g, x]) =>
      `<div><b>${n}</b>${g
        .split(" ")
        .map((v, i) => `<i${x.includes(i) ? ' class="x"' : ""}>${v}</i>`)
        .join("")}</div>`,
  )
  .join("");
// botões ligados antes da inicialização: um estado salvo estranho não os desliga
$("seq").onclick = (e) => {
  const b = e.target.closest(".ac");
  if (!b) return;
  const j = +b.dataset.j;
  sel = sel === j ? null : j;
  if (sel != null && !S.acordes) {
    S.acordes = true;
    save();
  }
  draw();
  if (sel != null)
    $("vozes").scrollIntoView({
      block: "nearest",
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
};
$("acordes").onclick = () => {
  S.acordes = !S.acordes;
  draw();
  save();
  // o painel abre abaixo do braço: leva a tela até ele, senão parece que nada aconteceu
  if (S.acordes)
    $("vozes").scrollIntoView({
      block: "nearest",
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
};
let exTimer;
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-ex]");
  if (!b) return;
  stop();
  draw();
  const dur = exemplo(b.dataset.ex, +b.dataset.i);
  document
    .querySelectorAll("[data-ex].tocando")
    .forEach((x) => x.classList.remove("tocando"));
  clearTimeout(exTimer);
  b.classList.add("tocando");
  exTimer = setTimeout(() => b.classList.remove("tocando"), dur * 1000);
});
ligar(draw);
const start = (d) => {
  let o = null;
  try {
    o = JSON.parse(localStorage.getItem("cf2"));
  } catch {}
  load((d && d.S) || o);
  S.mode = B[S.base].f === (S.mode === "M" ? "M" : "n") ? S.mode : B[S.base].f;
  draw();
  small();
};
const hh = window.claude && window.claude.hot;
if (hh && hh.snapshot) hh.snapshot(() => ({ S }));
hh && hh.ready ? hh.ready(start) : start(hh && hh.data);
let lw = innerWidth;
addEventListener("resize", () => {
  if (innerWidth !== lw) {
    lw = innerWidth;
    pintar();
    small();
  }
});
revelar();
