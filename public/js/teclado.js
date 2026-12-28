import { DEG, md, nome, pt, spell } from "./escala.js";

const BRANCAS = new Set([0, 2, 4, 5, 7, 9, 11]);
const MODOS = new Set(["M", "n", "h", "m"]);
const eventos = new WeakSet();
const acoes = new WeakMap();

export function mapearTeclas({
  escala,
  tom,
  modo,
  inicio = 48,
  oitavas = 2,
  acordePcs = [],
  alvo = null,
  ativo = null,
}) {
  if (!Number.isInteger(tom) || tom < 0 || tom > 11)
    throw new RangeError(`Tom inválido: ${tom}`);
  if (!MODOS.has(modo)) throw new RangeError(`Modo inválido: ${modo}`);
  const grausValidos = DEG[modo === "M" ? "M" : "x"];
  if (
    !Array.isArray(escala) ||
    escala.some(
      (n) =>
        !Number.isInteger(n?.m ?? n?.midi) ||
        (n.m ?? n.midi) < 0 ||
        (n.m ?? n.midi) > 127 ||
        !Object.hasOwn(grausValidos, n?.g),
    )
  )
    throw new RangeError("A escala precisa conter notas MIDI válidas");
  if (
    !Number.isInteger(inicio) ||
    inicio < 24 ||
    inicio > 108 ||
    md(inicio) !== 0 ||
    !Number.isInteger(oitavas) ||
    oitavas < 1 ||
    oitavas > 4 ||
    inicio + oitavas * 12 > 127
  )
    throw new RangeError("Registro inválido: use uma oitava C entre C1 e C8");
  if (
    !Array.isArray(acordePcs) ||
    acordePcs.some((n) => !Number.isInteger(n) || n < 0 || n > 127)
  )
    throw new RangeError("Notas do acorde inválidas");
  if (alvo !== null && (!Number.isInteger(alvo) || alvo < 0 || alvo > 127))
    throw new RangeError("Nota-alvo inválida");
  if (ativo !== null && (!Number.isInteger(ativo) || ativo < 0 || ativo > 127))
    throw new RangeError("Nota ativa inválida");

  const graus = new Map(
      escala.map((nota) => [md(nota.m ?? nota.midi), nota.g]),
    ),
    acordes = new Set(acordePcs.map((n) => md(n))),
    alvoPc = alvo === null ? null : md(alvo),
    fim = inicio + oitavas * 12;

  return Array.from({ length: fim - inicio + 1 }, (_, indice) => {
    const midi = inicio + indice,
      pc = md(midi),
      grau = graus.get(pc),
      naEscala = grau !== undefined,
      nomeNota = naEscala ? pt(spell(tom, modo, grau)) : pt(nome(pc, modo)),
      papeis = [];
    if (naEscala) papeis.push("nota da escala");
    if (pc === tom) papeis.push("tônica");
    if (acordes.has(pc)) papeis.push("nota do acorde");
    if (pc === alvoPc) papeis.push("nota-alvo");

    return {
      midi,
      nome: nomeNota,
      oitava: Math.floor(midi / 12) - 1,
      g: naEscala ? grau : null,
      grau: naEscala ? DEG[modo === "M" ? "M" : "x"][grau] : "",
      branca: BRANCAS.has(pc),
      escala: naEscala,
      tonica: pc === tom,
      acorde: acordes.has(pc),
      alvo: pc === alvoPc,
      ativa: midi === ativo,
      rotulo: `${nomeNota} ${Math.floor(midi / 12) - 1}${papeis.length ? `, ${papeis.join(", ")}` : ""}`,
    };
  });
}

function classeDaTecla(tecla) {
  return [
    "teclado-tecla",
    tecla.branca ? "teclado-branca" : "teclado-preta",
    tecla.escala ? "teclado-escala" : "",
    tecla.tonica ? "teclado-tonica" : "",
    tecla.acorde ? "teclado-acorde" : "",
    tecla.alvo ? "teclado-alvo" : "",
    tecla.ativa ? "teclado-ativa" : "",
  ]
    .filter(Boolean)
    .join(" ");
}

function markupDaTecla(tecla, x, largura, altura, alturaPreta, foco) {
  const h = tecla.branca ? altura : alturaPreta,
    classe = classeDaTecla(tecla),
    texto = tecla.escala || tecla.alvo || tecla.acorde
      ? `<text class="teclado-grau" x="${x + largura / 2}" y="${h - 25}" text-anchor="middle">${tecla.alvo ? "A" : tecla.grau}</text><text class="teclado-nome" x="${x + largura / 2}" y="${h - 9}" text-anchor="middle">${tecla.nome}</text>`
      : "";
  return `<g class="${classe}" data-midi="${tecla.midi}" role="button" tabindex="${foco ? 0 : -1}" aria-label="${tecla.rotulo}. Ativar para ouvir."><rect x="${x}" y="0" width="${largura}" height="${h}" rx="${tecla.branca ? 3 : 2}"/><title>${tecla.rotulo}</title>${texto}</g>`;
}

function ligarEventos(svg, aoTocar) {
  acoes.set(svg, aoTocar);
  if (eventos.has(svg)) return;
  eventos.add(svg);
  svg.addEventListener("click", (evento) => {
    const tecla = evento.target.closest("[data-midi]");
    if (tecla) acoes.get(svg)?.(+tecla.dataset.midi);
  });
  svg.addEventListener("keydown", (evento) => {
    const atual = evento.target.closest("[data-midi]");
    if (!atual) return;
    const teclas = [...svg.querySelectorAll("[data-midi]")].sort(
        (a, b) => +a.dataset.midi - +b.dataset.midi,
      ),
      indice = teclas.indexOf(atual);
    const deslocamentos = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowDown: -12,
      ArrowUp: 12,
    };
    if (Object.hasOwn(deslocamentos, evento.key)) {
      const proxima = teclas[indice + deslocamentos[evento.key]];
      if (proxima) {
        evento.preventDefault();
        atual.setAttribute("tabindex", "-1");
        proxima.setAttribute("tabindex", "0");
        proxima.focus();
      }
    } else if (evento.key === "Enter" || evento.key === " ") {
      evento.preventDefault();
      acoes.get(svg)?.(+atual.dataset.midi);
    }
  });
}

export function desenharTeclado(svg, teclas, aoTocar = () => {}) {
  svg.classList.add("teclado-mapa");
  const brancas = teclas.filter((tecla) => tecla.branca),
    oitavas = Math.round((teclas.at(-1).midi - teclas[0].midi) / 12),
    oitavasTexto = ["", "uma", "duas"][oitavas] ?? String(oitavas),
    larguraBranca = 46,
    larguraPreta = 28,
    altura = 184,
    alturaPreta = 112,
    largura = brancas.length * larguraBranca;
  let indiceBranca = 0;
  const desenhoBrancas = [],
    desenhoPretas = [];
  teclas.forEach((tecla, indice) => {
    if (tecla.branca) {
      desenhoBrancas.push(
        markupDaTecla(
          tecla,
          indiceBranca * larguraBranca,
          larguraBranca,
          altura,
          alturaPreta,
          indice === 0,
        ),
      );
      indiceBranca++;
      return;
    }
    const x = indiceBranca * larguraBranca - larguraPreta / 2;
    desenhoPretas.push(
      markupDaTecla(
        tecla,
        x,
        larguraPreta,
        altura,
        alturaPreta,
        indice === 0,
      ),
    );
  });
  svg.setAttribute("viewBox", `0 0 ${largura} ${altura}`);
  svg.setAttribute("role", "group");
  svg.setAttribute(
    "aria-label",
    `Teclado de ${oitavasTexto} ${oitavas === 1 ? "oitava" : "oitavas"}. Use as setas para navegar e Enter ou espaço para ouvir a nota.`,
  );
  svg.style.width = `${largura}px`;
  svg.style.height = `${altura}px`;
  svg.innerHTML = desenhoBrancas.join("") + desenhoPretas.join("");
  ligarEventos(svg, aoTocar);
}
