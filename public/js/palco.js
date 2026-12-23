// Painel fixo de prática (palco): expandido para configurar, minimizado enquanto toca.

// Estado puro: min = minimizado; auto = foi minimizado sozinho ao tocar.
export function reduzir(est, evento) {
  switch (evento) {
    case "alternar": // escolha da pessoa: vale até ela mudar de novo
      return { min: !est.min, auto: false };
    case "tocar": // começou a tocar: libera a tela, se estava aberto
      return est.min ? est : { min: true, auto: true };
    case "parar": // parou: reabre só se foi a base que minimizou
      return est.auto ? { min: false, auto: false } : est;
    default:
      throw new RangeError(`evento desconhecido: ${evento}`);
  }
}

export function iniciarPalco({ nav, palco, alterna }) {
  const raiz = document.documentElement.style;
  let est = { min: false, auto: false },
    tocando = false;
  // alturas reais viram variáveis CSS: o painel gruda abaixo da barra e as âncoras não ficam escondidas
  const medir = () => {
    const fixa = getComputedStyle(nav).position === "sticky";
    raiz.setProperty("--nav-h", fixa ? `${nav.offsetHeight}px` : "0px");
    raiz.setProperty("--palco-h", palco.hidden ? "0px" : `${palco.offsetHeight}px`);
  };
  const aplicar = () => {
    palco.dataset.estado = est.min ? "minimo" : "aberto";
    alterna.setAttribute("aria-expanded", String(!est.min));
    alterna.setAttribute("aria-label", est.min ? "Expandir painel" : "Recolher painel");
    for (const e of palco.querySelectorAll(".colapsa")) e.inert = est.min;
    medir();
  };
  if (typeof ResizeObserver === "function") {
    const ro = new ResizeObserver(medir);
    ro.observe(nav);
    ro.observe(palco);
  }
  aplicar();
  return {
    medir,
    // estado salvo (só ao carregar)
    definir(min) {
      est = { min: !!min, auto: false };
      aplicar();
    },
    // devolve se ficou minimizado, para salvar a escolha
    alternar() {
      est = reduzir(est, "alternar");
      aplicar();
      return est.min;
    },
    // chamar a cada desenho: só age quando começa ou para de tocar
    tocando(agora) {
      if (agora === tocando) return;
      tocando = agora;
      est = reduzir(est, agora ? "tocar" : "parar");
      aplicar();
    },
  };
}
