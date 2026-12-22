// Amostras gravadas de bateria e baixo (public/samples). Se não carregarem,
// as funções devolvem false e o app usa o som sintetizado.

// Camada de intensidade para v em 0..1 (n camadas, da mais fraca à mais forte)
export const camadaDe = (v, n) =>
  Math.max(0, Math.min(n - 1, Math.floor(v * n)));

// Escolhe uma variação da camada, sem repetir a anterior quando há mais de uma.
export function escolher(camadas, v, rnd = Math.random, ultimo = -1) {
  const lista = camadas[camadaDe(v, camadas.length)];
  if (lista.length === 1) return { item: lista[0], i: 0 };
  let i = Math.floor(rnd() * lista.length);
  if (i === ultimo) i = (i + 1) % lista.length;
  return { item: lista[i], i };
}

// Amostra mais próxima de uma nota e a taxa de reprodução que a afina.
export function maisProxima(midis, m) {
  if (!midis.length) throw new RangeError("maisProxima: sem amostras");
  const c = midis.reduce((a, b) => (Math.abs(b - m) < Math.abs(a - m) ? b : a));
  return { midi: c, taxa: 2 ** ((m - c) / 12) };
}

let dados = null,
  carregando = null;
const ultimos = new Map();
export const prontas = () => dados !== null;

const baixar = async (ac, url) => {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return ac.decodeAudioData(await r.arrayBuffer());
};

// Baixa e decodifica tudo uma vez; falhas deixam o app no som sintetizado.
export function carregar(ac) {
  carregando ??= (async () => {
    try {
      const base = new URL("../samples/", import.meta.url),
        man = await (await fetch(new URL("manifesto.json", base))).json(),
        ler = (arq) => baixar(ac, new URL(arq, base)),
        bateria = {},
        baixo = new Map();
      await Promise.all([
        ...Object.entries(man.bateria).map(async ([nome, camadas]) => {
          bateria[nome] = await Promise.all(
            camadas.map((l) => Promise.all(l.map(ler))),
          );
        }),
        ...Object.entries(man.baixo).map(async ([midi, arq]) =>
          baixo.set(Number(midi), await ler(arq)),
        ),
      ]);
      dados = { bateria, baixo };
    } catch (e) {
      carregando = null; // tenta de novo no próximo toque
      console.warn(JSON.stringify({ evento: "amostras_falha", erro: String(e) }));
    }
  })();
  return carregando;
}

const tocar = (ac, buf, dest, t, ganho, taxa = 1) => {
  const s = ac.createBufferSource(),
    g = ac.createGain();
  s.buffer = buf;
  s.playbackRate.value = taxa;
  g.gain.value = ganho;
  s.connect(g).connect(dest);
  s.start(t);
  return { s, g };
};

// Golpe de bateria; v = intensidade 0..1. Devolve false se não houver amostra.
export function golpe(ac, dest, nome, t, v, ganho = 1, rnd = Math.random) {
  const camadas = dados?.bateria[nome];
  if (!camadas) return false;
  const vv = Math.max(0, Math.min(1, v + (rnd() - 0.5) * 0.08)),
    { item, i } = escolher(camadas, vv, rnd, ultimos.get(nome));
  ultimos.set(nome, i);
  tocar(ac, item, dest, t, ganho);
  return true;
}

// Nota de baixo (midi) por d segundos. Devolve false se não houver amostra.
export function notaBaixo(ac, dest, m, t, d, ganho = 0.8) {
  if (!dados || !dados.baixo.size) return false;
  const { midi, taxa } = maisProxima([...dados.baixo.keys()], m),
    dur = Math.max(0.1, d),
    { s, g } = tocar(ac, dados.baixo.get(midi), dest, t, ganho, taxa);
  g.gain.setValueAtTime(ganho, t + dur);
  g.gain.setTargetAtTime(0, t + dur, 0.04);
  s.stop(t + dur + 0.4);
  return true;
}
