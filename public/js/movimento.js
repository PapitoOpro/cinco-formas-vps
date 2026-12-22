// Animações do topo (biblioteca Motion, empacotada em vendor/motion.js).
import { animate, stagger, inView } from "./vendor/motion.js";

const calmo = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// Compara o braço anterior com o novo: notas entram e saem, o anel pulsa
// e a faixa da região desliza de uma forma para a outra.
function transicao(svg, antes, depois) {
  if (calmo()) return;
  const novos = [],
    aneis = [];
  svg.querySelectorAll(".nt").forEach((el) => {
    const k = el.dataset.k,
      a = antes.notas.get(k),
      d = depois.notas.get(k);
    if (!a) novos.push(el);
    else if (d.anel && !a.anel) aneis.push(el.querySelector(".anel"));
  });
  if (novos.length)
    animate(
      novos,
      { opacity: [0, 1], scale: [0.35, 1] },
      { duration: 0.5, delay: stagger(0.012), ease: [0.2, 1.2, 0.3, 1] },
    );
  if (aneis.length)
    animate(
      aneis,
      { opacity: [0, 1], scale: [1.7, 1] },
      { duration: 0.45, ease: "easeOut" },
    );

  const saindo = [...antes.notas].filter(([k]) => !depois.notas.has(k));
  if (saindo.length) {
    const fant = [];
    for (const [, v] of saindo) {
      svg.insertAdjacentHTML("beforeend", v.html);
      const el = svg.lastElementChild;
      el.classList.add("fantasma");
      fant.push(el);
    }
    animate(
      fant,
      { opacity: [1, 0], scale: [1, 0.5] },
      { duration: 0.28, ease: "easeIn" },
    ).then(() => fant.forEach((e) => e.remove()));
  }

  const a = antes.reg,
    b = depois.reg,
    el = svg.querySelector(".faixa");
  if (el && b) {
    if (a && (a.x !== b.x || a.w !== b.w))
      animate(0, 1, {
        type: "spring",
        stiffness: 170,
        damping: 20,
        onUpdate: (p) => {
          el.setAttribute("x", a.x + (b.x - a.x) * p);
          el.setAttribute("width", Math.max(0, a.w + (b.w - a.w) * p));
        },
      });
    else if (!a) animate(el, { opacity: [0, 1] }, { duration: 0.4 });
  }
}

// Pulso a cada tempo: o ponto acende e as tônicas respiram no tempo 1.
function batida(n) {
  if (calmo() || n < 0) return;
  const pontos = document.querySelectorAll("#pulso i");
  if (pontos[n])
    animate(pontos[n], { scale: [1.9, 1] }, { duration: 0.4, ease: "easeOut" });
  if (n === 0) {
    const t = document.querySelectorAll("#braco .tn .disco");
    if (t.length)
      animate(t, { scale: [1.22, 1] }, { duration: 0.5, ease: "easeOut" });
  }
}

// Seções abaixo do topo aparecem suavemente ao rolar.
function revelar() {
  if (calmo()) return;
  document.querySelectorAll(".band:not(.hero) > .in").forEach((el) => {
    el.style.opacity = 0;
    inView(
      el,
      () => {
        animate(
          el,
          { opacity: [0, 1], y: [28, 0] },
          { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
        );
        const itens = el.querySelectorAll(
          ".formas > div, .two > div, .conta li",
        );
        if (itens.length)
          animate(
            itens,
            { opacity: [0, 1], y: [18, 0] },
            { duration: 0.55, delay: stagger(0.07), ease: "easeOut" },
          );
      },
      { amount: 0.15 },
    );
  });
}

export { transicao, batida, revelar };
