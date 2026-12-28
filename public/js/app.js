import {
  md,
  F,
  place,
  placeForma,
  notes,
  PENTATONICA,
  pentatonica,
  posicoesDaNota,
  sequenciaVaiTresVoltaUm,
  KM,
  Km,
  pt,
  MN,
  nome,
  spell,
  DEG,
} from "./escala.js";
import { B, Q, build } from "./bases.js";
import {
  campoHarmonico,
  aplicacaoPentatonicaII_V_I,
  montarProgressao,
  notasGuia,
  conducaoDeVozes,
  PROGRESSAO_MAX,
  PROGRESSOES_PRONTAS,
} from "./harmonia.js";
import { vozesNoBraco, desenharConducao } from "./conducao.js";
import { R } from "./ritmos.js";
import { D, S, save, load } from "./estado.js";
import { board, paint, PALCO } from "./braco.js";
import { revelar } from "./movimento.js";
import { formasNaRegiao, diagrama, regiao } from "./acordes.js";
import { exemplo } from "./exemplos.js";
import { iniciarPalco } from "./palco.js";
import {
  INSTRUMENTOS,
  escolherInstrumentoNaInterface,
  instrumentoNaInterface,
  instrumento,
  vistaInstrumentoEscolhida,
} from "./instrumentos.js";
import { ac, vol, audio, piano, click, later } from "./audio.js";
import { tocando, ligar, stop, play } from "./sequenciador.js";
import { ROTINAS_ESTUDO, rotinaValida } from "./rotinas.js";
import { desenharTeclado, mapearTeclas } from "./teclado.js";
const $ = (i) => document.getElementById(i);
const tecladoAtivo = vistaInstrumentoEscolhida() === "teclado";
const palcoCtl = iniciarPalco({
  nav: document.querySelector(".site-nav"),
  palco: $("palco"),
  alterna: $("palco-alterna"),
});
let cur = [],
  curPalco = [], // notas que o painel mostra (escala, ou pentatônica na tela de pentatônica)
  loPalco = 0,
  formaFixa = null, // forma escolhida pelo exercício; null = a mais próxima da casa
  exercicioAtivo = false,
  fixaTimer,
  ringPalco, // notas do acorde em destaque no braço (anel)
  acordePalco = null, // acorde que a tela de harmonia mostra no painel
  progAtiva = false,
  progTimer;
let contextoTeclado = { escala: [], tom: S.key, modo: S.mode, acordePcs: [] };
const HERO_PALETTE = {
  fundo: "#211810",
  traste: "#9f8c79",
  marca: "rgba(255,255,255,.2)",
  corda: "#efe4d6",
  rotulo: "#c9b8a6",
  nota: "#f6ecdf",
  notaTxt: "#21150f",
  tonica: "#ffb020",
  tonicaTxt: "#21150f",
  anel: "#35e0c4",
  brilho: "#ffcf70",
};
const tocarTecla = (midi) => {
  audio(S);
  piano(midi, ac.currentTime + 0.02, 0.65);
};
const pintar = (g) => {
  if (!tecladoAtivo) return paint(S, curPalco, tocando(), g, loPalco, ringPalco);
  desenharTeclado(
    $("braco"),
    mapearTeclas({
      ...contextoTeclado,
      inicio: S.tecladoRegistro,
      ativo: g?.m ?? g?.midi ?? null,
    }),
    tocarTecla,
  );
};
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
    if (tecladoAtivo) {
      const notas =
        currentView === "harmony"
          ? ac.notas.map((nota) => pt(nota.nome))
          : Q[ac.q].map((intervalo) => pt(nome(md(ac.r + intervalo), "M")));
      h = `<p class="vozes-t"><b>${ac.simbolo ?? ac.n}</b> · notas do acorde: ${notas.join(" · ")}</p>`;
    } else {
      const { lo, hi } = regiao(S.casa, ac.k, ac.m),
        lista = formasNaRegiao(ac.r, ac.q, lo, hi).slice(0, 6);
      h = `<p class="vozes-t"><b>${ac.n}</b> nas casas ${lo} a ${hi}</p><div class="vozes-g">${lista.map((f) => `<figure>${diagrama(f)}</figure>`).join("")}</div>`;
    }
  }
  if (h !== vozesHtml) $("vozes").innerHTML = vozesHtml = h;
}
function draw() {
  const harmonia = currentView === "harmony",
    c = !harmonia && tocando() && tocando().on,
    ch = c ? tocando().ch : build(S.base, S.key),
    ton = harmonia ? harmoniaKey : c ? tocando().show : S.key,
    v = harmonia ? { key: harmoniaKey, mode: "M" } : c ? { key: c.k, mode: c.m } : S,
    maj = v.mode === "M" ? v.key : md(v.key + 3),
    penta = currentView === "penta",
    pm = v.mode === "M" ? "M" : "n",
    { i, p } =
      formaFixa != null
        ? placeForma(formaFixa, maj, S.casa)
        : place(maj, S.casa),
    f = harmonia ? "M" : B[S.base].f;
  if (sel != null && sel >= ch.length) sel = null;
  const acordeAtual = harmonia
    ? acordePalco
    : sel != null
      ? ch[sel]
      : c || ch[0];
  const acordeVozes = tecladoAtivo
    ? acordeAtual
    : harmonia
      ? sel != null
        ? ch[sel]
        : c || ch[0]
      : acordeAtual;
  cur = notes(i, p, v.key, v.mode);
  ringPalco = harmonia
    ? acordePalco?.pcs
    : tecladoAtivo && acordeAtual && (c || S.acordes)
      ? Q[acordeAtual.q].map((intervalo) => md(acordeAtual.r + intervalo))
      : c && c.gt;
  curPalco = penta ? pentatonica(cur, pm) : cur;
  loPalco = formaFixa != null ? Math.max(0, p - 1) : S.casa - 1;
  contextoTeclado = {
    escala: curPalco,
    tom: v.key,
    modo: v.mode,
    acordePcs: ringPalco ?? [],
  };
  if (penta && pentaMode !== (S.mode === "M" ? "M" : "n")) {
    pentaMode = S.mode === "M" ? "M" : "n";
    drawPentatonicas();
  }
  if (penta)
    drawPentaTom(
      ton,
      c && tocando().want != null ? tocando().want : null,
    );
  if (tecladoAtivo) {
    const hero = $("hero-braco");
    hero.classList.add("teclado-mapa");
    desenharTeclado(
      hero,
      mapearTeclas({
        ...contextoTeclado,
        inicio: S.tecladoRegistro,
        oitavas: 1,
      }),
      tocarTecla,
    );
    hero.style.width = "100%";
    hero.style.height = "auto";
  } else {
    board($("hero-braco"), {
      ns: cur,
      lo: S.casa - 1,
      n: 7,
      h: 250,
      pal: HERO_PALETTE,
      faixa: true,
      lab: (q) =>
        S.rot === "d"
          ? q.of >= 4
            ? 4
            : q.of + 1
          : S.rot === "g"
            ? DEG[v.mode === "M" ? "M" : "x"][q.g]
            : spell(v.key, v.mode, q.g),
    });
  }
  [...$("tons").children].forEach((b, k) => {
    const n = nome(k, f);
    b.textContent = n + (f === "n" ? "m" : "");
    b.setAttribute("aria-pressed", k === ton);
    b.classList.toggle("pendente", !!tocando() && tocando().want === k);
    b.setAttribute("aria-label", `${b.textContent}, ${pt(n)}${f === "n" ? " menor" : " maior"}`);
  });
  const d = p - S.casa,
    escalaTxt = penta ? `${pm === "M" ? "maior" : "menor"} pentatônica` : MN[v.mode],
    primeiraOitava = Math.floor(S.tecladoRegistro / 12) - 1,
    registroTxt = `Dó${primeiraOitava}–Dó${primeiraOitava + 2}`,
    maoTxt =
      formaFixa != null
        ? "exercício"
        : d
          ? d < 0
            ? "uma casa para trás"
            : "uma casa para a frente"
          : "sem mover a mão";
  $("pos").textContent = tecladoAtivo
    ? `${c ? c.n + ": " : ""}${harmonia && acordePalco ? `${acordePalco.simbolo} (${acordePalco.romano}): ` : ""}${pt(nome(v.key, v.mode))} ${escalaTxt}, ${registroTxt}${tocando() && tocando().want != null ? ` · próximo: ${pt(nome(tocando().want, f))}` : ""}`
    : `${c ? c.n + ": " : ""}${harmonia && acordePalco ? `${acordePalco.simbolo} (${acordePalco.romano}): ` : ""}${pt(nome(v.key, v.mode))} ${escalaTxt}, forma ${i + 1}, ${maoTxt}${tocando() && tocando().want != null ? ` · próximo: ${pt(nome(tocando().want, f))}` : ""}`;
  const hx = ch
      .map(
        (a, j) =>
          `<button type="button" class="ac" data-j="${j}">${a.n}</button>`,
      )
      .join("");
  if (hx !== seqHtml) $("seq").innerHTML = seqHtml = hx;
  vozes(acordeVozes);
  $("acordes").setAttribute("aria-pressed", S.acordes);
  $("acordes").textContent = S.acordes
    ? "Ocultar acordes"
    : tecladoAtivo
      ? "Destacar acorde"
      : "Mostrar acordes";
  [...$("seq").children].forEach((e, j) => {
    e.classList.toggle("on", !!c && j === tocando().bar);
    e.setAttribute("aria-pressed", sel === j);
  });
  for (const k in D) if ($(k)) $(k).value = S[k];
  mostrarVol();
  $("casav").textContent = S.casa;
  $("bpmv").textContent = S.bpm;
  const rodando = harmonia ? progAtiva : !!tocando();
  $("play").textContent = rodando
    ? "Parar"
    : harmonia
      ? "Ouvir progressão"
      : "Tocar base";
  palcoCtl.tocando(rodando || (!harmonia && !!tocando()) || exercicioAtivo);
  $("play").classList.toggle("rodando", rodando);
  pintar();
}
const toggle = () => {
  if (tocando()) {
    stop();
    draw();
    save();
  } else play();
};
// na tela de harmonia o botão do painel toca a progressão montada
const acaoPlay = () => {
  if (currentView !== "harmony") return toggle();
  if (progAtiva) pararTudo();
  else ouvirProgressao();
};
$("play").onclick = acaoPlay;
$("palco-alterna").onclick = () => {
  S.palcoMin = palcoCtl.alternar();
  save();
};
addEventListener("keydown", (e) => {
  if (
    e.code === "Space" &&
    !e.target.closest("button,select,input,a,summary")
  ) {
    e.preventDefault();
    acaoPlay();
  }
});
$("ouvir").onclick = () => {
  stop();
  draw();
  audio(S);
  const notasEscala = tecladoAtivo
      ? mapearTeclas({
          ...contextoTeclado,
          inicio: S.tecladoRegistro,
        })
          .filter((tecla) => tecla.escala)
          .map((tecla) => ({ m: tecla.midi }))
      : curPalco,
    sq = [...notasEscala, ...notasEscala.slice(0, -1).reverse()],
    t0 = ac.currentTime + 0.1,
    st = 30 / S.bpm;
  sq.forEach((q, i) => {
    piano(q.m, t0 + i * st, st * 1.3);
    later(t0 + i * st, () => pintar(q));
  });
  later(t0 + sq.length * st, () => pintar());
};
$("tons").onclick = (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (currentView === "harmony") {
    harmoniaKey = +b.dataset.k;
    acordePalco = null;
    drawHarmonia();
    draw();
    return;
  }
  escolherTomMusica(+b.dataset.k);
};
function escolherTomMusica(key) {
  if (!Number.isInteger(key) || key < 0 || key >= KM.length)
    throw new RangeError(`Tom inválido: ${key}`);
  if (tocando() && !tocando().intro) {
    tocando().want = key;
  } else {
    S.key = key;
    if (tocando()) tocando().ton = tocando().show = S.key;
  }
  draw();
  save();
}
$("penta-tom-key").onchange = (e) =>
  escolherTomMusica(Number(e.target.value));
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
const escolherModo = (v) => {
  S.mode = v;
  const f = v === "M" ? "M" : "n";
  if (B[S.base].f !== f) {
    S.base = B.findIndex((b) => b.f === f);
    sel = null;
    if (tocando()) tocando().novo = 1;
  }
  draw();
};
on("modo", escolherModo);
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
on("tecladoRegistro", (v) => {
  S.tecladoRegistro = +v;
  draw();
  if (currentView === "penta") drawPentaAplicacao();
});
on(
  "bpm",
  (v) => {
    S.bpm = +v;
    $("bpmv").textContent = v;
  },
  "oninput",
);
const mostrarVol = () => {
  for (const k of "dbck") $(`v_${k}n`).textContent = `${S["v_" + k]}%`;
};
for (const k of "dbck")
  on(
    "v_" + k,
    (v) => {
      S["v_" + k] = +v;
      if (ac) vol(S);
      mostrarVol();
    },
    "oninput",
  );
// painel de volume (engrenagem na barra): abre, fecha com Esc, botão ou clique fora
const painelVol = $("vol-painel"),
  botaoVol = $("vol-btn"),
  abrirVol = (abrir) => {
    painelVol.hidden = !abrir;
    botaoVol.setAttribute("aria-expanded", String(abrir));
    if (abrir) $("v_d").focus();
  };
botaoVol.onclick = () => abrirVol(painelVol.hidden);
$("vol-fechar").onclick = () => {
  abrirVol(false);
  botaoVol.focus();
};
$("vol-padrao").onclick = () => {
  for (const k of "dbck") {
    S["v_" + k] = D["v_" + k];
    $("v_" + k).value = D["v_" + k];
  }
  if (ac) vol(S);
  mostrarVol();
  save();
};
addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !painelVol.hidden) {
    abrirVol(false);
    botaoVol.focus();
  }
});
addEventListener("pointerdown", (e) => {
  if (!painelVol.hidden && !e.target.closest("#vol-painel, #vol-btn"))
    abrirVol(false);
});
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
function atualizarRotina() {
  const rotina = ROTINAS_ESTUDO.find((item) => item.id === S.rotina);
  if (!rotina) return;
  $("routine-status").textContent = `Rotina escolhida: ${rotina.titulo} · ${rotina.duracao} minutos`;
  $("routine-options").querySelectorAll("[data-rotina]").forEach((button) => {
    const escolhida = button.dataset.rotina === S.rotina;
    button.setAttribute("aria-pressed", String(escolhida));
    button.textContent = escolhida ? "Rotina escolhida" : "Escolher rotina";
    button.closest(".routine-option").classList.toggle("is-selected", escolhida);
  });
}
function montarRotinas() {
  const options = $("routine-options");
  options.innerHTML = ROTINAS_ESTUDO.map(
    (rotina) => {
      const passos = tecladoAtivo
        ? rotina.passosTeclado ?? rotina.passos
        : rotina.passos;
      return `
      <article class="routine-option" data-id="${rotina.id}">
        <p class="routine-duration">${rotina.duracao} <span>minutos</span></p>
        <h3>${rotina.titulo}</h3>
        <p class="routine-summary">${rotina.resumo}</p>
        <ol class="routine-steps">
          ${passos
            .map(
              (passo) => `
                <li>
                  <span class="routine-step-time">${passo.minutos} min</span>
                  <div><h4>${passo.titulo}</h4><p>${passo.descricao}</p></div>
                </li>
              `,
            )
            .join("")}
        </ol>
        <div class="routine-actions">
          <button type="button" data-rotina="${rotina.id}" aria-pressed="false">Escolher rotina</button>
          <a href="${rotina.aula}">${rotina.nomeAula}</a>
        </div>
      </article>
    `;
    },
  ).join("");
  options.onclick = (event) => {
    const button = event.target.closest("button[data-rotina]");
    if (!button || !rotinaValida(button.dataset.rotina)) return;
    S.rotina = button.dataset.rotina;
    save();
    atualizarRotina();
  };
  atualizarRotina();
}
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
let pentaMode = "M";
$("penta-tom-formas").innerHTML = F.map(
  (_, i) =>
    `<article class="penta-card">
      <h3 id="penta-tom-title-${i}"></h3>
      <svg id="penta-tom-f${i}" role="img"></svg>
      <button type="button" class="penta-listen" data-penta-tom="${i}">Ouvir forma</button>
    </article>`,
).join("");
$("penta-formas").innerHTML = EX.map(
  (_, i) =>
    `<div class="penta-card">
      <h3 id="penta-title-${i}"></h3>
      <svg id="penta-f${i}" role="img"></svg>
      <button type="button" class="penta-listen" data-penta="${i}">Ouvir forma</button>
    </div>`,
).join("");
let pentaTomCache = "",
  pentaTomKey = S.key;
const formaPentaNoTom = (i, key = pentaTomKey) => {
  const { p } = placeForma(i, key, S.casa);
  return {
    p,
    ns: pentatonica(notes(i, p, key, pentaMode), pentaMode),
  };
};
function drawPentaTom(key = S.key, nextKey = null) {
  pentaTomKey = key;
  const cache = `${key}:${nextKey ?? ""}:${pentaMode}:${S.casa}:${$("instrumento-select").value}`;
  if (cache === pentaTomCache) return;
  pentaTomCache = cache;
  const nomeEscala = (tom) =>
    `${pt(nome(tom, pentaMode))} ${pentaMode === "M" ? "maior" : "menor"}`;
  const resumo = `Tom da música: ${nomeEscala(key)}.`;
  $("penta-tom-resumo").textContent =
    nextKey == null
      ? resumo
      : `${resumo} Acompanhamento muda para ${nomeEscala(nextKey)} no próximo compasso.`;
  $("penta-tom-key").innerHTML = (pentaMode === "M" ? KM : Km)
    .map((nota, tom) => `<option value="${tom}">${pt(nota)}</option>`)
    .join("");
  $("penta-tom-key").value = String(nextKey ?? key);
  F.forEach((_, i) => {
    const { p, ns } = formaPentaNoTom(i, key);
    const casas = `${p}–${p + 4}`;
    const svg = $(`penta-tom-f${i}`);
    $("penta-tom-title-" + i).textContent = `Forma ${i + 1} · casas ${casas}`;
    svg.setAttribute(
      "aria-label",
      `${nomeEscala}, forma ${i + 1}, casas ${p} a ${p + 4}`,
    );
    board(svg, {
      ns,
      lo: p,
      n: 5,
      h: 190,
      lab: (q) => (q.of >= 4 ? 4 : q.of + 1),
      pal: PALCO,
    });
    $("penta-tom-formas")
      .querySelector(`[data-penta-tom="${i}"]`)
      .setAttribute("aria-label", `Ouvir forma ${i + 1}, ${nomeEscala}`);
  });
}
function drawPentatonicas() {
  const menor = pentaMode === "n";
  const graus = menor ? ["1", "♭3", "4", "5", "♭7"] : ["1", "2", "3", "5", "6"];
  const grauSelect = $("penta-exercicio-grau");
  const grauAtual = Number(grauSelect.value || 0);
  grauSelect.innerHTML = graus
    .map((grau, i) => `<option value="${i}">${grau}</option>`)
    .join("");
  grauSelect.value = String(grauAtual < graus.length ? grauAtual : 0);
  $("penta-graus").textContent = `Graus da escala: ${menor ? "1 · ♭3 · 4 · 5 · ♭7" : "1 · 2 · 3 · 5 · 6"}`;
  [...$("penta-tipo").querySelectorAll("[data-modo]")].forEach((b) =>
    b.setAttribute("aria-pressed", b.dataset.modo === pentaMode),
  );
  EX.forEach(([key], i) => {
    const tonica = md(key - (menor ? 3 : 0));
    const tipo = menor ? "menor" : "maior";
    const nomeEscala = `${pt(nome(tonica, pentaMode))} ${tipo}`;
    $("penta-title-" + i).textContent = `Forma ${i + 1}: ${nomeEscala}`;
    const svg = $("penta-f" + i);
    svg.setAttribute("aria-label", `Forma ${i + 1}, ${nomeEscala}`);
    board(svg, {
      ns: pentatonica(notes(i, 6, tonica, pentaMode), pentaMode),
      lo: 6,
      n: 5,
      h: 200,
      lab: (q) => (q.of >= 4 ? 4 : q.of + 1),
      pal: PALCO,
    });
    const listen = $("penta-formas").querySelector(`[data-penta="${i}"]`);
    listen.setAttribute("aria-label", `Ouvir forma ${i + 1}, ${nomeEscala}`);
  });
}
$("penta-tipo").onclick = (e) => {
  const b = e.target.closest("[data-modo]");
  if (!b || b.dataset.modo === pentaMode) return;
  escolherModo(b.dataset.modo); // o painel e o tipo de pentatônica andam juntos
  save();
};
$("penta-formas").onclick = (e) => {
  const b = e.target.closest("[data-penta]");
  if (!b) return;
  const i = +b.dataset.penta;
  const tonica = md(EX[i][0] - (pentaMode === "n" ? 3 : 0));
  const ns = pentatonica(notes(i, 6, tonica, pentaMode), pentaMode);
  ouvirPentatonica(ns);
};
$("penta-tom-formas").onclick = (e) => {
  const b = e.target.closest("[data-penta-tom]");
  if (!b) return;
  ouvirPentatonica(formaPentaNoTom(+b.dataset.pentaTom, pentaTomKey).ns);
};
function ouvirPentatonica(ns) {
  stop();
  audio(S);
  const seq = [...ns, ...ns.slice(0, -1).reverse()];
  const t0 = ac.currentTime + 0.1;
  const step = 30 / S.bpm;
  seq.forEach((q, j) => piano(q.m, t0 + j * step, step * 1.3));
}
$("penta-exercicio-bpm").oninput = (e) => {
  $("penta-exercicio-bpm-valor").textContent = e.target.value;
};
$("penta-exercicio-tocar").onclick = () => {
  const i = +$("penta-exercicio-forma").value;
  stop();
  audio(S);
  // o exercício acontece no painel: mesmo tom, forma escolhida, nota acesa a cada batida
  formaFixa = tecladoAtivo ? null : i;
  draw();
  const ns = tecladoAtivo
      ? mapearTeclas({
          ...contextoTeclado,
          inicio: S.tecladoRegistro,
        })
          .filter((tecla) => tecla.escala)
          .map((tecla) => ({ m: tecla.midi, g: tecla.g }))
      : curPalco,
    grau = PENTATONICA[pentaMode][+$("penta-exercicio-grau").value],
    inicio = ns.findIndex((nota) => md(nota.g) === grau);
  if (inicio < 0 || inicio + 2 >= ns.length) {
    formaFixa = null;
    draw();
    $("penta-exercicio-status").textContent =
      "Este grau não aparece na forma escolhida. Selecione outra forma ou grau.";
    return;
  }
  $("penta-exercicio-status").textContent = "";
  const sequencia = sequenciaVaiTresVoltaUm(ns, inicio),
    step = 60 / (+$("penta-exercicio-bpm").value * 4),
    t0 = ac.currentTime + 0.1;
  exercicioAtivo = true;
  draw();
  sequencia.forEach((q, j) => {
    const t = t0 + j * step;
    piano(q.m, t, step * 0.9);
    if (j % 4 === 0) click(t, j === 0 ? 1500 : 1000);
    later(t, () => pintar(q));
  });
  clearTimeout(fixaTimer);
  fixaTimer = setTimeout(
    () => {
      formaFixa = null;
      exercicioAtivo = false;
      draw();
    },
    (sequencia.length * step + 0.8) * 1000,
  );
};
let harmoniaKey = 0;
let harmoniaFormato = "triades";
let harmoniaDesafio = null;
let pentaAplicacaoTom = 0;
let pentaAplicacaoCasa = 8;
let pentaAplicacaoForma = "auto";
let pentaAplicacaoFrase = "a";
let pentaAplicacaoRitmo = "semínimas";
const RITMOS_FRASE = {
  "semínimas": { tempos: [0, 1, 2, 3], duracao: 0.88 },
  "colcheias": { tempos: [0, 0.5, 2, 2.5], duracao: 0.42 },
  "sincopado": { tempos: [0, 1.5, 2, 3.5], duracao: 0.42 },
};
const fraseDoCaminho = (item) =>
  pentaAplicacaoFrase === "b" ? item.fraseAlternativa : item.frase;
function drawPentaAplicacao() {
  const select = $("penta-aplicacao-tom");
  if (!select.options.length)
    select.innerHTML = KM.map(
      (_, key) =>
        `<option value="${key}">${pt(nome(key, "M"))}</option>`,
    ).join("");
  select.value = String(pentaAplicacaoTom);
  $("penta-aplicacao-regiao").value = String(pentaAplicacaoCasa);
  $("penta-aplicacao-forma-select").value = pentaAplicacaoForma;
  $("penta-aplicacao-frase-select").value = pentaAplicacaoFrase;
  $("penta-aplicacao-ritmo-select").value = pentaAplicacaoRitmo;
  $("penta-aplicacao-titulo").textContent =
    `II–V–I em ${pt(nome(pentaAplicacaoTom, "M"))} maior`;
  const aplicacao = aplicacaoPentatonicaII_V_I(pentaAplicacaoTom);
  $("penta-aplicacao-acordes").innerHTML = aplicacao
    .map(
      (item) => `<article class="penta-aplicacao-card">
        <p class="penta-aplicacao-grau">${item.papel} · ${item.acorde.simbolo}${item.papel === "V" ? "alt" : ""}</p>
        <h3>${item.escala}</h3>
        <p><b>Cor sugerida:</b> ${item.cor}</p>
        <p><b>Notas:</b> ${item.notas.map((nota) => nota.nome).join(" · ")}</p>
        <p><b>Sobre o acorde:</b> ${item.formula.join(" · ")}</p>
        <p><b>Frase ${pentaAplicacaoFrase.toUpperCase()}:</b> ${fraseDoCaminho(item).map((nota) => nota.nome).join(" · ")}</p>
        <p><b>Nota-alvo:</b> ${item.frase.at(-1).nome} (${item.alvo})</p>
        <button
          type="button"
          data-penta-frase="${item.papel}"
          aria-label="Ouvir frase deste acorde: ${item.papel}, ${item.acorde.simbolo}${item.papel === "V" ? " alterado" : ""}"
        >Ouvir frase deste acorde</button>
        <details class="penta-aplicacao-forma">
          <summary>Ver desenho na região selecionada</summary>
          <svg id="penta-aplicacao-forma-${item.papel}" role="img"></svg>
        </details>
      </article>`,
    )
    .join("");
  aplicacao.forEach((item) => {
    if (tecladoAtivo) {
      const svg = $(`penta-aplicacao-forma-${item.papel}`),
        details = svg.closest("details"),
        alvo = item.frase.at(-1);
      details.querySelector("summary").textContent = "Ver mapa de teclas";
      details.addEventListener("toggle", () => {
        if (!details.open || svg.dataset.drawn) return;
        const escala = item.notas.map((nota) => ({
          m: nota.midi,
          g: md(nota.midi - item.tonica),
        }));
        svg.classList.add("teclado-mapa");
        desenharTeclado(
          svg,
          mapearTeclas({
            escala,
            tom: item.tonica,
            modo: item.modo,
            inicio: S.tecladoRegistro,
            acordePcs: item.acorde.notas.map((nota) => md(nota.midi)),
            alvo: alvo.midi,
          }),
          tocarTecla,
        );
        svg.dataset.drawn = "true";
      });
      return;
    }
    const raizMaior =
      item.modo === "M" ? item.tonica : md(item.tonica + 3);
    const posicao =
      pentaAplicacaoForma === "auto"
        ? place(raizMaior, pentaAplicacaoCasa)
        : placeForma(+pentaAplicacaoForma, raizMaior, pentaAplicacaoCasa);
    if (!posicao)
      throw new Error(`Sem desenho de pentatônica para ${item.escala}`);
    const svg = $(`penta-aplicacao-forma-${item.papel}`);
    const notaAlvo = item.frase.at(-1);
    const alvoMidi = md(notaAlvo.midi);
    const primeiraCasa = Math.max(0, posicao.p - 1);
    const quantidadeCasas = 6;
    const mapa = pentatonica(
      notes(posicao.i, posicao.p, item.tonica, item.modo),
      item.modo,
    ).map((nota) => ({ ...nota, alvo: false }));
    const posicoesAlvo = posicoesDaNota(
      alvoMidi,
      primeiraCasa,
      quantidadeCasas,
    );
    if (!posicoesAlvo.length)
      throw new Error(`Sem posição da nota-alvo ${notaAlvo.nome} no braço`);
    posicoesAlvo.forEach((posicaoAlvo) => {
      const nota = mapa.find(
        (item) =>
          item.s === posicaoAlvo.s && item.f === posicaoAlvo.f,
      );
      if (nota) {
        nota.alvo = true;
      } else {
        mapa.push({
          ...posicaoAlvo,
          g: md(posicaoAlvo.m - item.tonica),
          of: 0,
          alvo: true,
        });
      }
    });
    mapa.sort((a, b) => a.m - b.m);
    svg.setAttribute(
      "aria-label",
      `${item.escala}, forma ${posicao.i + 1}, casas ${primeiraCasa} a ${primeiraCasa + quantidadeCasas - 1}; A marca ${notaAlvo.nome}, a nota-alvo`,
    );
    const details = svg.closest("details");
    details.querySelector("summary").textContent =
      `Ver forma ${posicao.i + 1} · casas ${primeiraCasa}–${primeiraCasa + quantidadeCasas - 1}`;
    details.addEventListener("toggle", () => {
      if (!details.open || svg.dataset.drawn) return;
      board(svg, {
        ns: mapa,
        lo: primeiraCasa,
        n: quantidadeCasas,
        h: 180,
        lab: (q) => (q.alvo ? "A" : q.of >= 4 ? 4 : q.of + 1),
        ring: [alvoMidi],
        pal: PALCO,
      });
      svg.dataset.drawn = "true";
    });
  });
}
$("penta-aplicacao-tom").onchange = (e) => {
  pentaAplicacaoTom = +e.target.value;
  drawPentaAplicacao();
};
$("penta-aplicacao-regiao").onchange = (e) => {
  pentaAplicacaoCasa = +e.target.value;
  drawPentaAplicacao();
};
$("penta-aplicacao-forma-select").onchange = (e) => {
  pentaAplicacaoForma = e.target.value;
  drawPentaAplicacao();
};
$("penta-aplicacao-frase-select").onchange = (e) => {
  pentaAplicacaoFrase = e.target.value;
  drawPentaAplicacao();
};
$("penta-aplicacao-ritmo-select").onchange = (e) => {
  pentaAplicacaoRitmo = e.target.value;
};
function tocarPentaAplicacao(frase = false, papel = null) {
  const progressao = aplicacaoPentatonicaII_V_I(pentaAplicacaoTom);
  const selecionado = papel
    ? progressao.find((item) => item.papel === papel)
    : null;
  if (papel && !selecionado)
    throw new RangeError(`Acorde inválido na aplicação: ${papel}`);
  const aplicacao = selecionado ? [selecionado] : progressao;
  const beat = 60 / +$("penta-exercicio-bpm").value;
  const compasso = beat * 4;
  const ritmo = RITMOS_FRASE[pentaAplicacaoRitmo];
  stop();
  audio(S);
  const t0 = ac.currentTime + 0.1;
  aplicacao.forEach((item, i) => {
    const inicio = t0 + i * compasso;
    const notasAcorde =
      item.papel === "II"
        ? item.acorde.notas
        : item.acorde.notas.filter(
            (nota) => md(nota.midi - item.acorde.notas[0].midi) !== 7,
          );
    notasAcorde.forEach((nota) =>
      piano(nota.midi, inicio, compasso * 0.88, 0.12),
    );
    const notas = frase ? fraseDoCaminho(item) : item.notas;
    const tempos = frase ? ritmo.tempos : notas.map((_, j) => j / 2);
    notas.forEach((nota, j) =>
      piano(
        nota.midi,
        inicio + tempos[j] * beat,
        beat * (frase ? ritmo.duracao : 0.42),
      ),
    );
    for (let tempo = 0; tempo < 4; tempo++)
      click(inicio + tempo * beat, tempo === 0 ? 1500 : 1000);
  });
}
$("penta-aplicacao-ouvir").onclick = () => tocarPentaAplicacao();
$("penta-aplicacao-frase").onclick = () => tocarPentaAplicacao(true);
$("penta-aplicacao-acordes").onclick = (e) => {
  const botao = e.target.closest("[data-penta-frase]");
  if (botao) tocarPentaAplicacao(true, botao.dataset.pentaFrase);
};
function drawHarmonia() {
  $("harmonia-tom").textContent =
    `Campo harmônico de ${pt(nome(harmoniaKey, "M"))} maior`;
  if (!$("harmonia-tons").children.length)
    $("harmonia-tons").innerHTML = KM.map((_, key) => {
      const name = nome(key, "M");
      return `<button type="button" data-tom="${key}" aria-label="${name}, ${pt(name)} maior">${name}</button>`;
    }).join("");
  [...$("harmonia-tons").querySelectorAll("[data-tom]")].forEach((b) =>
    b.setAttribute("aria-pressed", +b.dataset.tom === harmoniaKey),
  );
  [...$("harmonia-formatos").querySelectorAll("[data-formato]")].forEach((b) =>
    b.setAttribute("aria-pressed", b.dataset.formato === harmoniaFormato),
  );
  $("harmonia-acordes").innerHTML = campoHarmonico(
    harmoniaKey,
    harmoniaFormato,
  )
    .map((acorde, i) => {
      const notas = acorde.notas.map((n) => pt(n.nome)).join(" · ");
      const classe =
        acorde.funcao === "Tônica"
          ? "tonica"
          : acorde.funcao === "Subdominante"
            ? "subdominante"
            : "dominante";
      return `<article class="harmonia-card harmonia-${classe}">
        <p class="harmonia-romano">${acorde.romano} · ${acorde.grau}º grau</p>
        <button type="button" data-harmonia="${i}" aria-label="Ouvir ${acorde.simbolo}, notas ${notas}">${acorde.simbolo}</button>
        <p class="harmonia-qualidade">${acorde.qualidade}</p>
        <p class="harmonia-notas">${notas}</p>
        <span class="harmonia-funcao">${acorde.funcao}</span>
      </article>`;
    })
    .join("");
  drawProgressao();
  novoDesafioHarmonia();
}
function mostrarAcorde(acorde) {
  acordePalco = {
    simbolo: acorde.simbolo,
    romano: acorde.romano,
    pcs: [...new Set(acorde.notas.map((n) => md(n.midi)))],
  };
  draw();
}
function pararTudo() {
  stop();
  clearTimeout(progTimer);
  clearTimeout(fixaTimer);
  progAtiva = exercicioAtivo = false;
  formaFixa = acordePalco = null;
  draw();
}
// toca acordes e mostra cada um no painel (anel nas notas do acorde);
// com mostrar = false só toca, para o treino de ouvido não entregar a resposta
function tocarHarmonia(
  acordes,
  { passo, duracao, clique = 0, manter = false, mostrar = true },
) {
  stop();
  if (!mostrar) acordePalco = null;
  audio(S);
  const inicio = ac.currentTime + 0.1;
  acordes.forEach((acorde, i) => {
    const t = inicio + i * passo;
    acorde.notas.forEach((n) => piano(n.midi, t, duracao, 0.12));
    if (clique)
      for (let b = 0; b < 4; b++) click(t + b * clique, b === 0 ? 1500 : 1000);
    if (mostrar) later(t, () => mostrarAcorde(acorde));
  });
  progAtiva = acordes.length > 1; // um acorde só não precisa minimizar o painel
  draw();
  clearTimeout(progTimer);
  progTimer = setTimeout(
    () => {
      progAtiva = false;
      if (!manter) acordePalco = null;
      draw();
    },
    (acordes.length * passo + 0.3) * 1000,
  );
}
const ouvirAcordes = (acordes, manter = false) =>
  tocarHarmonia(acordes, { passo: 0.85, duracao: 0.78, manter });
function novoDesafioHarmonia() {
  const campo = campoHarmonico(harmoniaKey, harmoniaFormato).filter((acorde) =>
    [1, 4, 5].includes(acorde.grau),
  );
  harmoniaDesafio = campo[Math.floor(Math.random() * campo.length)];
  $("harmonia-desafio-resultado").textContent = "";
  $("harmonia-desafio-respostas")
    .querySelectorAll("button")
    .forEach((button) => (button.disabled = false));
}
$("harmonia-desafio-ouvir").onclick = () => {
  if (harmoniaDesafio)
    tocarHarmonia([harmoniaDesafio], {
      passo: 0.85,
      duracao: 0.78,
      mostrar: false,
    });
};
$("harmonia-desafio-novo").onclick = novoDesafioHarmonia;
$("harmonia-desafio-respostas").onclick = (event) => {
  const button = event.target.closest("[data-funcao]");
  if (!button || !harmoniaDesafio || button.disabled) return;
  const correta = button.dataset.funcao === harmoniaDesafio.funcao;
  const sentido = {
    Tônica: "repouso, o lugar de chegada",
    Subdominante: "afastamento que prepara o movimento",
    Dominante: "tensão que tende a resolver na tônica",
  }[harmoniaDesafio.funcao];
  $("harmonia-desafio-resultado").textContent = correta
    ? `Isso: ${harmoniaDesafio.simbolo} (${harmoniaDesafio.romano}) sugere ${sentido}.`
    : `Era ${harmoniaDesafio.simbolo} (${harmoniaDesafio.romano}), ${harmoniaDesafio.funcao.toLowerCase()}: ${sentido}.`;
  $("harmonia-desafio-respostas")
    .querySelectorAll("button")
    .forEach((answer) => (answer.disabled = true));
};
$("harmonia-tons").onclick = (e) => {
  const b = e.target.closest("[data-tom]");
  if (!b) return;
  harmoniaKey = +b.dataset.tom;
  acordePalco = null;
  drawHarmonia();
  draw();
};
$("harmonia-formatos").onclick = (e) => {
  const b = e.target.closest("[data-formato]");
  if (!b || b.dataset.formato === harmoniaFormato) return;
  harmoniaFormato = b.dataset.formato;
  drawHarmonia();
};
$("harmonia-acordes").onclick = (e) => {
  const b = e.target.closest("[data-harmonia]");
  if (!b) return;
  const acorde = campoHarmonico(harmoniaKey, harmoniaFormato)[+b.dataset.harmonia];
  if (acorde) ouvirAcordes([acorde], true);
};
let harmoniaGraus = [1, 4, 5, 1];
let passosBraco = [],
  trocaBraco = 0;
function drawTrocaBraco() {
  $("harmonia-braco-trocas")
    .querySelectorAll("[data-troca]")
    .forEach((b) => b.setAttribute("aria-pressed", +b.dataset.troca === trocaBraco));
  $("harmonia-braco-desenho").innerHTML = passosBraco.length
    ? desenharConducao(passosBraco[trocaBraco])
    : "";
}
$("harmonia-braco-trocas").onclick = (e) => {
  const b = e.target.closest("[data-troca]");
  if (!b) return;
  trocaBraco = +b.dataset.troca;
  drawTrocaBraco();
};
function drawProgressao() {
  const campo = campoHarmonico(harmoniaKey, harmoniaFormato);
  $("harmonia-progressao-add").innerHTML = campo
    .map(
      (a, i) =>
        `<button type="button" data-add="${i + 1}" aria-label="Adicionar ${a.simbolo} (${a.romano})">${a.romano}<small>${a.simbolo}</small></button>`,
    )
    .join("");
  $("harmonia-progressao-add").querySelectorAll("button").forEach((b) => {
    b.disabled = harmoniaGraus.length >= PROGRESSAO_MAX;
  });
  $("harmonia-progressao-prontas").innerHTML = PROGRESSOES_PRONTAS.map(
    (p, i) => `<button type="button" data-pronta="${i}">${p.nome}</button>`,
  ).join("");
  const acordes = harmoniaGraus.length
    ? montarProgressao(harmoniaKey, harmoniaFormato, harmoniaGraus)
    : [];
  $("harmonia-progressao-lista").innerHTML = acordes
    .map(
      (a, i) =>
        `<li><span>${a.romano}</span><b>${a.simbolo}</b><button type="button" data-remover="${i}" aria-label="Remover ${a.simbolo}, posição ${i + 1}">×</button></li>`,
    )
    .join("");
  $("harmonia-progressao-vazia").hidden = acordes.length > 0;
  const trocas = conducaoDeVozes(acordes);
  $("harmonia-guias").hidden = !trocas.length;
  $("harmonia-guias-lista").innerHTML = trocas
    .map(
      (t) => `<li><b>${t.de} → ${t.para}</b><ul>${t.vozes
        .map(
          (v) =>
            `<li class="voz-${v.tipo.replace(" ", "-")}">${pt(v.de)} (${v.deRotulo}) → ${pt(v.para)} (${v.paraRotulo}): ${v.tipo === "nota comum" ? "nota comum" : `${v.tipo} ${v.semitons < 0 ? "descendo" : "subindo"}`}</li>`,
        )
        .join("")}</ul></li>`,
    )
    .join("");
  $("harmonia-guias-nota").textContent = harmoniaFormato === "setimas"
    ? "Notas-guia: 3ª e 7ª de cada acorde."
    : "Notas-guia: 3ª e 5ª. Com sétima você vê a 3ª e a 7ª, que definem o som do acorde.";
  passosBraco = tecladoAtivo ? [] : vozesNoBraco(acordes);
  trocaBraco = Math.min(trocaBraco, Math.max(0, passosBraco.length - 1));
  $("harmonia-braco-trocas").innerHTML = passosBraco
    .map((t, i) => `<button type="button" data-troca="${i}">${t.de} → ${t.para}</button>`)
    .join("");
  drawTrocaBraco();
  $("harmonia-progressao-ouvir").disabled = !acordes.length;
  $("harmonia-progressao-limpar").disabled = !acordes.length;
}
$("harmonia-progressao-add").onclick = (e) => {
  const b = e.target.closest("[data-add]");
  if (!b || harmoniaGraus.length >= PROGRESSAO_MAX) return;
  harmoniaGraus.push(+b.dataset.add);
  drawProgressao();
  $("harmonia-progressao-add").querySelector(`[data-add="${b.dataset.add}"]`)?.focus();
};
$("harmonia-progressao-prontas").onclick = (e) => {
  const b = e.target.closest("[data-pronta]");
  if (!b) return;
  harmoniaGraus = [...PROGRESSOES_PRONTAS[+b.dataset.pronta].graus];
  drawProgressao();
  $("harmonia-progressao-prontas").querySelector(`[data-pronta="${b.dataset.pronta}"]`)?.focus();
};
$("harmonia-progressao-lista").onclick = (e) => {
  const b = e.target.closest("[data-remover]");
  if (!b) return;
  const posicao = +b.dataset.remover;
  harmoniaGraus.splice(posicao, 1);
  drawProgressao();
  const botoes = $("harmonia-progressao-lista").querySelectorAll("[data-remover]");
  (botoes[Math.min(posicao, botoes.length - 1)] ??
    $("harmonia-progressao-add").querySelector("button"))?.focus();
};
$("harmonia-progressao-limpar").onclick = () => {
  harmoniaGraus = [];
  drawProgressao();
  $("harmonia-progressao-add").querySelector("button")?.focus();
};
$("harmonia-progressao-bpm").oninput = (e) => {
  $("harmonia-progressao-bpm-valor").textContent = e.target.value;
};
function ouvirProgressao() {
  if (!harmoniaGraus.length) return;
  const acordes = montarProgressao(harmoniaKey, harmoniaFormato, harmoniaGraus),
    beat = 60 / +$("harmonia-progressao-bpm").value;
  tocarHarmonia(acordes, { passo: 4 * beat, duracao: 4 * beat * 0.95, clique: beat });
}
$("harmonia-progressao-ouvir").onclick = ouvirProgressao;
$("harmonia-exemplo").onclick = () => {
  const acordes = campoHarmonico(harmoniaKey, harmoniaFormato);
  ouvirAcordes([acordes[0], acordes[3], acordes[4], acordes[0]]);
};
// Instrumento: textos e rótulos seguem a escolha; trocar grava e recarrega (os módulos leem o instrumento na carga).
(() => {
  const inst = instrumento();
  const select = $("instrumento-select");
  select.innerHTML =
    Object.values(INSTRUMENTOS)
      .map((i) => `<option value="${i.id}">${i.nome}</option>`)
      .join("") +
    '<option value="teclado">Teclado</option>';
  select.value = instrumentoNaInterface();
  select.setAttribute("aria-label", "Instrumento");
  select.onchange = () => {
    escolherInstrumentoNaInterface(select.value);
    location.reload();
  };
  document.documentElement.dataset.instrumentoVista = tecladoAtivo
    ? "teclado"
    : "cordas";
  const textoInst = tecladoAtivo
    ? { locucao: "no teclado", deInstrumento: "do teclado" }
    : inst;
  document.querySelectorAll("[data-cordas-only]").forEach((el) => {
    el.hidden = tecladoAtivo;
  });
  document.querySelectorAll("[data-teclado-only]").forEach((el) => {
    el.hidden = !tecladoAtivo;
  });
  document.querySelectorAll("[data-inst]").forEach((el) => {
    el.textContent = textoInst[el.dataset.inst];
  });
  $("tecladoRegistroControl").hidden = !tecladoAtivo;
  $("palco").setAttribute(
    "aria-label",
    `Painel de prática: tom, ${tecladoAtivo ? "teclado" : "braço"} e base`,
  );
  $("braco").setAttribute(
    "aria-label",
    tecladoAtivo
      ? "Teclado com as notas e os graus da escala escolhida"
      : `Braço ${inst.deInstrumento} com as notas da escala escolhida`,
  );
  // o desenho do herói apaga o <title> do SVG; o nome acessível vai direto no elemento
  const hero = $("hero-braco");
  hero.removeAttribute("aria-labelledby");
  hero.setAttribute(
    "aria-label",
    tecladoAtivo
      ? "Teclas destacadas da escala escolhida"
      : `Notas da escala no braço ${inst.deInstrumento}, na região escolhida`,
  );
})();
let currentView =
  location.hash === "#estudo-maior"
    ? "study"
    : location.hash === "#estudo-pentatonica"
      ? "penta"
      : location.hash === "#estudo-harmonia"
        ? "harmony"
        : "home";
let vistaAnterior = currentView;
function updateView() {
  const hash = location.hash;
  if (hash === "#estudo-maior") currentView = "study";
  else if (hash === "#estudo-pentatonica") currentView = "penta";
  else if (hash === "#estudo-harmonia") currentView = "harmony";
  else if (
    hash === "" ||
    hash === "#inicio" ||
    hash === "#estudos" ||
    hash === "#planos"
  )
    currentView = "home";
  if (currentView !== vistaAnterior) {
    vistaAnterior = currentView;
    pararTudo();
  }
  $("palco").dataset.vista = currentView;
  const studying = currentView === "study";
  $("home-view").hidden = currentView !== "home";
  $("study-view").hidden = !studying;
  $("palco").hidden = currentView === "home";
  palcoCtl.medir();
  $("pentatonic-view").hidden = currentView !== "penta";
  $("harmony-view").hidden = currentView !== "harmony";
  if (!hash) return;
  requestAnimationFrame(() => {
    if (currentView !== "home") draw();
    if (studying && !tecladoAtivo) small();
    if (currentView === "penta") {
      drawPentatonicas();
      drawPentaAplicacao();
    }
    if (currentView === "harmony") drawHarmonia();
    const target = $(hash.slice(1));
    if (target) {
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
    }
    if (target)
      target.scrollIntoView({
        block: "start",
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
      });
  });
}
addEventListener("hashchange", updateView);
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
  montarRotinas();
  palcoCtl.definir(S.palcoMin);
  S.mode = B[S.base].f === (S.mode === "M" ? "M" : "n") ? S.mode : B[S.base].f;
  draw();
  if (!tecladoAtivo) small();
  updateView();
};
const hh = window.claude && window.claude.hot;
if (hh && hh.snapshot) hh.snapshot(() => ({ S }));
hh && hh.ready ? hh.ready(start) : start(hh && hh.data);
let lw = innerWidth;
addEventListener("resize", () => {
  if (innerWidth !== lw) {
    lw = innerWidth;
    pintar();
    if (!tecladoAtivo) small();
  }
});
revelar();
