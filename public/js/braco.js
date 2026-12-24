import { instrumento } from "./instrumentos.js";
import { md, spell, DEG } from "./escala.js";
import { transicao } from "./movimento.js";

// Paleta clássica (formas pequenas, fundo claro) e paleta de palco (topo do app).
const CLASSICA = {
  fundo: "#2c1a14",
  traste: "#b9a99a",
  marca: "#8d7768",
  corda: "#dcd0c2",
  rotulo: "#e6d5c4",
  nota: "#fbf3e8",
  notaTxt: "#21150f",
  tonica: "#d32a1f",
  tonicaTxt: "#fff",
  anel: "#ff5a48",
  brilho: "#f0b43c",
};
const PALCO = {
  fundo: "url(#madeira)",
  traste: "var(--neck-fret, #d9cdbf)",
  marca: "var(--neck-inlay, rgba(255,255,255,.2))",
  corda: "var(--neck-string, #efe4d6)",
  rotulo: "var(--neck-label, #a89686)",
  nota: "var(--neck-note, #fbf3e8)",
  notaTxt: "var(--neck-note-text, #21150f)",
  tonica: "url(#ouro)",
  tonicaTxt: "var(--neck-root-text, #21150f)",
  anel: "var(--neck-ring, #35e0c4)",
  brilho: "var(--neck-active, #ffe08a)",
};
const DEFS = `<defs>
  <linearGradient id="madeira" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--neck-top, #2b1a12)"/><stop offset="1" stop-color="var(--neck-bottom, #150d09)"/></linearGradient>
  <linearGradient id="ouro" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--neck-accent-top, #ffd36b)"/><stop offset="1" stop-color="var(--neck-accent-bottom, #ff9a00)"/></linearGradient>
  <filter id="halo" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="5"/></filter>
</defs>`;

const estados = new WeakMap();

function board(
  svg,
  {
    ns,
    lo,
    n,
    h,
    lab,
    ring,
    glow,
    pal = CLASSICA,
    faixa = false,
    anima = false,
    inst = instrumento(),
  },
) {
  const rotulos = inst.rotulos,
    N = rotulos.length;
  const w = svg.clientWidth || 600,
    H = h,
    x0 = 30,
    cw = (w - x0 - 6) / n,
    sy = (H - 64) / (N - 1),
    y = (s) => 22 + (N - 1 - s) * sy,
    x = (f) => x0 + (f - lo + 0.5) * cw,
    r = Math.min(sy * 0.44, cw * 0.42, 17);
  svg.setAttribute("viewBox", `0 0 ${w} ${H}`);
  svg.style.height = H + "px";
  let o =
    (pal === PALCO ? DEFS : "") +
    `<rect width="${w}" height="${H}" fill="${pal.fundo}"/>`;
  // faixa da região: onde a mão fica parada
  let reg = null;
  if (faixa && ns.length) {
    const a = Math.min(...ns.map((q) => q.f)),
      b = Math.max(...ns.map((q) => q.f));
    reg = { x: x(a) - cw / 2 + 2, w: (b - a + 1) * cw - 4 };
    o += `<rect class="faixa" x="${reg.x}" y="10" width="${reg.w}" height="${(N - 1) * sy + 24}" rx="14" fill="var(--neck-region, rgba(255,176,32,.10))" stroke="var(--neck-region-edge, rgba(255,176,32,.45))" stroke-width="1.5"/>`;
  }
  for (let i = 0; i <= n; i++)
    o += `<rect x="${x0 + i * cw - 1.5}" y="16" width="3" height="${(N - 1) * sy + 12}" fill="${pal.traste}" opacity="${pal === PALCO ? 0.55 : 1}"/>`;
  for (let f = lo; f < lo + n; f++) {
    if ([3, 5, 7, 9, 15].includes(f))
      o += `<circle cx="${x(f)}" cy="${y((N - 1) / 2)}" r="5" fill="${pal.marca}"/>`;
    if (f === 12)
      o += `<circle cx="${x(f)}" cy="${y((N - 1) / 2 - 1)}" r="5" fill="${pal.marca}"/><circle cx="${x(f)}" cy="${y((N - 1) / 2 + 1)}" r="5" fill="${pal.marca}"/>`;
    o += `<text x="${x(f)}" y="${H - 7}" text-anchor="middle" fill="${pal.rotulo}" font-size="13">${f}</text>`;
  }
  for (let s = 0; s < N; s++)
    o += `<line x1="${x0}" x2="${w}" y1="${y(s)}" y2="${y(s)}" stroke="${pal.corda}" stroke-width="${2.8 - s * (1.75 / (N - 1))}"/><text x="13" y="${y(s) + 5}" text-anchor="middle" fill="${pal.rotulo}" font-size="13">${rotulos[s]}</text>`;
  const notas = new Map();
  for (const q of ns) {
    const T = q.g === 0,
      A = !!(ring && ring.includes(md(q.m))),
      cx = x(q.f),
      cy = y(q.s),
      k = `${q.s}-${q.f}`;
    let g = "";
    if (T && pal === PALCO && glow !== q)
      g += `<circle class="halo" cx="${cx}" cy="${cy}" r="${r + 3}" fill="var(--neck-halo, #ffb020)" opacity=".55" filter="url(#halo)"/>`;
    if (A)
      g += `<circle class="anel" cx="${cx}" cy="${cy}" r="${r + 3.5}" fill="none" stroke="${pal.anel}" stroke-width="3.5"/>`;
    g += `<circle class="disco" cx="${cx}" cy="${cy}" r="${r}" fill="${glow === q ? pal.brilho : T ? pal.tonica : pal.nota}"/><text x="${cx}" y="${cy + 5}" text-anchor="middle" font-weight="700" font-size="14" fill="${T && glow !== q ? pal.tonicaTxt : pal.notaTxt}">${lab(q)}</text>`;
    const html = `<g class="nt${T ? " tn" : ""}" data-k="${k}">${g}</g>`;
    notas.set(k, { html, anel: A });
    o += html;
  }
  svg.innerHTML = o;
  if (anima) {
    const atual = { w, lo, reg, notas },
      antes = estados.get(svg);
    estados.set(svg, atual);
    if (antes && antes.w === w && antes.lo === lo) transicao(svg, antes, atual);
  }
}
function paint(S, cur, pl, g, lo = S.casa - 1, anel) {
  const c = pl && pl.on,
    v = c ? { key: c.k, mode: c.m } : S;
  board(document.getElementById("braco"), {
    ns: cur,
    lo,
    n: 7,
    h: 280,
    ring: anel ?? (c && c.gt),
    glow: g,
    pal: PALCO,
    faixa: true,
    anima: true,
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
export { board, paint, PALCO };
