// Gera a cópia publicada de public/ em .build/public com endereços versionados.
// O index.html (sempre sem cache) aponta para app.js?v=<hash> e um import map faz o
// mesmo com cada módulo. Assim nenhum navegador ou CDN reaproveita um JS ou CSS antigo
// depois de uma publicação: cada conteúdo novo tem um endereço novo.
// Uso: node tools/versionar.mjs   (o deploy.sh já chama)
import { createHash } from "node:crypto";
import {
  cpSync,
  readFileSync,
  writeFileSync,
  readdirSync,
  rmSync,
  mkdirSync,
} from "node:fs";
import { join, relative } from "node:path";

const ORIGEM = "public",
  DESTINO = ".build/public";
const hash = (f) =>
  createHash("sha256").update(readFileSync(f)).digest("hex").slice(0, 10);

rmSync(".build", { recursive: true, force: true });
mkdirSync(".build", { recursive: true });
cpSync(ORIGEM, DESTINO, { recursive: true });

// todos os módulos JS
const modulos = [];
const varre = (d) => {
  for (const e of readdirSync(d, { withFileTypes: true })) {
    const p = join(d, e.name);
    if (e.isDirectory()) varre(p);
    else if (p.endsWith(".js"))
      modulos.push(relative(ORIGEM, p).replaceAll("\\", "/"));
  }
};
varre(join(ORIGEM, "js"));

const v = Object.fromEntries(modulos.map((m) => [m, hash(join(ORIGEM, m))]));
const imports = Object.fromEntries(
  modulos.map((m) => [`./${m}`, `./${m}?v=${v[m]}`]),
);
const mapa = `<script type="importmap">${JSON.stringify({ imports })}</script>`;

let html = readFileSync(join(ORIGEM, "index.html"), "utf8");
const trocar = (de, para) => {
  if (!html.includes(de)) throw new Error("index.html: não achei " + de);
  html = html.replace(de, para);
};
trocar(
  '<link rel="stylesheet" href="estilo.css" />',
  `<link rel="stylesheet" href="estilo.css?v=${hash(join(ORIGEM, "estilo.css"))}" />`,
);
trocar(
  '<link rel="stylesheet" href="estilo-estudio.css" />',
  `<link rel="stylesheet" href="estilo-estudio.css?v=${hash(join(ORIGEM, "estilo-estudio.css"))}" />`,
);
trocar(
  '<script type="module" src="js/app.js"></script>',
  `${mapa}\n    <script type="module" src="js/app.js?v=${v["js/app.js"]}"></script>`,
);
writeFileSync(join(DESTINO, "index.html"), html);
console.log(
  `Versionados: ${modulos.length} módulos e estilos em ${DESTINO}`,
);
