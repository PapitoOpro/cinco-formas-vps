import { md, spell, DEG } from "./escala.js";
function board(svg, { ns, lo, n, h, lab, ring, glow }) {
  const w = svg.clientWidth || 600,
    H = h,
    x0 = 30,
    cw = (w - x0 - 6) / n,
    sy = (H - 64) / 5,
    y = (s) => 22 + (5 - s) * sy,
    x = (f) => x0 + (f - lo + 0.5) * cw,
    r = Math.min(sy * 0.44, cw * 0.42, 17);
  svg.setAttribute("viewBox", `0 0 ${w} ${H}`);
  svg.style.height = H + "px";
  let o = `<rect width="${w}" height="${H}" fill="#2c1a14"/>`;
  for (let i = 0; i <= n; i++)
    o += `<rect x="${x0 + i * cw - 1.5}" y="16" width="3" height="${5 * sy + 12}" fill="#b9a99a"/>`;
  for (let f = lo; f < lo + n; f++) {
    if ([3, 5, 7, 9, 15].includes(f))
      o += `<circle cx="${x(f)}" cy="${y(2.5)}" r="5" fill="#8d7768"/>`;
    if (f === 12)
      o += `<circle cx="${x(f)}" cy="${y(1.5)}" r="5" fill="#8d7768"/><circle cx="${x(f)}" cy="${y(3.5)}" r="5" fill="#8d7768"/>`;
    o += `<text x="${x(f)}" y="${H - 7}" text-anchor="middle" fill="#e6d5c4" font-size="13">${f}</text>`;
  }
  for (let s = 0; s < 6; s++)
    o += `<line x1="${x0}" x2="${w}" y1="${y(s)}" y2="${y(s)}" stroke="#dcd0c2" stroke-width="${2.8 - s * 0.35}"/><text x="13" y="${y(s) + 5}" text-anchor="middle" fill="#e6d5c4" font-size="13">${"EADGBe"[s]}</text>`;
  for (const q of ns) {
    const T = q.g === 0;
    if (ring && ring.includes(md(q.m)))
      o += `<circle cx="${x(q.f)}" cy="${y(q.s)}" r="${r + 3.5}" fill="none" stroke="#ff5a48" stroke-width="3.5"/>`;
    o += `<circle cx="${x(q.f)}" cy="${y(q.s)}" r="${r}" fill="${glow === q ? "#f0b43c" : T ? "#d32a1f" : "#fbf3e8"}"/><text x="${x(q.f)}" y="${y(q.s) + 5}" text-anchor="middle" font-weight="700" font-size="14" fill="${T && glow !== q ? "#fff" : "#21150f"}">${lab(q)}</text>`;
  }
  svg.innerHTML = o;
}
function paint(S, cur, pl, g) {
  const c = pl && pl.on,
    v = c ? { key: c.k, mode: c.m } : S;
  board(document.getElementById("braco"), {
    ns: cur,
    lo: S.casa - 1,
    n: 7,
    h: 280,
    ring: c && c.gt,
    glow: g,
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
export { board, paint };
