// Condução das notas-guia no braço: cada voz fica em uma corda e anda as casas do intervalo.
// Sem DOM, testável no Node.
import { md, pt } from "./escala.js";
import { instrumento } from "./instrumentos.js";
import { conducaoDeVozes, notasGuia } from "./harmonia.js";

const CASA_INICIAL = 7;

// Casas (sem corda solta) onde a nota existe na corda.
function casasDaNota(aberta, midi, casas) {
  const out = [];
  for (let f = md(midi - aberta) || 12; f <= casas; f += 12) out.push(f);
  return out;
}

// Anda a voz pelos intervalos; se sair do braço, repete a nota uma oitava acima ou abaixo.
function percorrer(inicio, semitons, casas) {
  const caminho = [inicio];
  for (const d of semitons) {
    let f = caminho.at(-1) + d;
    if (f < 1) f += 12;
    else if (f > casas) f -= 12;
    caminho.push(f);
  }
  return caminho;
}

// Segue cada nota-guia do primeiro acorde pelas trocas.
function seguir(trocas, rotulo) {
  return trocas.map((troca) => {
    const voz = troca.vozes.find((v) => v.deRotulo === rotulo);
    rotulo = voz.paraRotulo;
    return voz;
  });
}

// Menos abertura da mão em toda a progressão; no empate, perto da casa inicial.
const custo = ([a, b]) =>
  a.reduce((s, f, i) => s + Math.abs(f - b[i]), 0) * 10 +
  Math.abs(a[0] - CASA_INICIAL) +
  Math.abs(b[0] - CASA_INICIAL);

// Uma entrada por troca de acorde, com a corda e as casas de saída e chegada de cada voz.
export function vozesNoBraco(acordes, inst = instrumento()) {
  const trocas = conducaoDeVozes(acordes);
  if (!trocas.length) return [];
  // as duas cordas do meio: E A [D G] B e
  const primeira = Math.floor(inst.afinacao.length / 2) - 1;
  const cordas = [primeira, primeira + 1];
  const guias = notasGuia(acordes[0]);
  let melhor = null;
  for (const ordem of [[0, 1], [1, 0]]) {
    const vozes = ordem.map((g) => seguir(trocas, guias[g].rotulo));
    const [graves, agudas] = ordem.map((g, i) =>
      casasDaNota(inst.afinacao[cordas[i]], guias[g].midi, inst.casas).map((f) =>
        percorrer(f, vozes[i].map((v) => v.semitons), inst.casas),
      ),
    );
    for (const a of graves)
      for (const b of agudas)
        if (!melhor || custo([a, b]) < custo(melhor.caminhos))
          melhor = { vozes, caminhos: [a, b] };
  }
  return trocas.map((troca, t) => ({
    de: troca.de,
    para: troca.para,
    vozes: melhor.vozes.map((passos, i) => ({
      corda: cordas[i],
      deCasa: melhor.caminhos[i][t],
      paraCasa: melhor.caminhos[i][t + 1],
      de: pt(passos[t].de),
      deRotulo: passos[t].deRotulo,
      para: pt(passos[t].para),
      paraRotulo: passos[t].paraRotulo,
    })),
  }));
}

// SVG de uma troca: círculo vazado = saída, cheio = chegada, seta = caminho na corda.
export function desenharConducao(troca, inst = instrumento()) {
  const todas = troca.vozes.flatMap((v) => [v.deCasa, v.paraCasa]);
  const lo = Math.max(1, Math.min(...todas) - 1),
    n = Math.max(6, Math.max(...todas) - lo + 2),
    N = inst.rotulos.length,
    x0 = 30,
    cw = 58,
    sy = 30,
    w = x0 + n * cw + 6,
    h = 22 + (N - 1) * sy + 40,
    x = (f) => x0 + (f - lo + 0.5) * cw,
    y = (s) => 22 + (N - 1 - s) * sy;
  let o = `<rect width="${w}" height="${h}" rx="10" fill="#2c1a14"/>`;
  for (let i = 0; i <= n; i++)
    o += `<line x1="${x0 + i * cw}" x2="${x0 + i * cw}" y1="22" y2="${y(0)}" stroke="#b9a99a" stroke-width="2"/>`;
  for (let f = lo; f < lo + n; f++)
    o += `<text x="${x(f)}" y="${h - 10}" text-anchor="middle" fill="#e6d5c4" font-size="13">${f}</text>`;
  inst.rotulos.forEach((rotulo, s) => {
    o += `<line x1="${x0}" x2="${x0 + n * cw}" y1="${y(s)}" y2="${y(s)}" stroke="#dcd0c2" opacity=".6"/><text x="14" y="${y(s) + 4}" text-anchor="middle" fill="#e6d5c4" font-size="13">${rotulo}</text>`;
  });
  for (const v of troca.vozes) {
    const cy = y(v.corda),
      de = x(v.deCasa),
      para = x(v.paraCasa);
    if (v.deCasa !== v.paraCasa) {
      const dir = Math.sign(para - de),
        ponta = para - dir * 14;
      o += `<line x1="${de + dir * 13}" x2="${ponta - dir * 6}" y1="${cy}" y2="${cy}" stroke="#35e0c4" stroke-width="3"/><path d="M${ponta} ${cy}l${-dir * 8} -5v10z" fill="#35e0c4"/>`;
      o += `<circle cx="${de}" cy="${cy}" r="13" fill="#2c1a14" stroke="#fbf3e8" stroke-width="2"/><text x="${de}" y="${cy + 4}" text-anchor="middle" font-size="11" fill="#fbf3e8">${v.de}</text>`;
    }
    o += `<circle cx="${para}" cy="${cy}" r="13" fill="#ffb020"/><text x="${para}" y="${cy + 4}" text-anchor="middle" font-size="11" font-weight="700" fill="#21150f">${v.para}</text>`;
  }
  const resumo = troca.vozes
    .map((v) =>
      v.deCasa === v.paraCasa
        ? `corda ${inst.rotulos[v.corda]}: ${v.de} fica na casa ${v.deCasa}`
        : `corda ${inst.rotulos[v.corda]}: ${v.de} na casa ${v.deCasa} para ${v.para} na casa ${v.paraCasa}`,
    )
    .join("; ");
  return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${troca.de} para ${troca.para}. ${resumo}.">${o}</svg>`;
}
