// Lista os arquivos que o site precisa e falha se algum não existir em public/.
// Fontes: a lista A do sw.js e todo import relativo dos módulos em public/js.
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { join, dirname, resolve, relative } from "node:path";

const pub = resolve("public");
const sw = readFileSync(join(pub, "sw.js"), "utf8");
const bloco = sw.match(/A=\[([^\]]*)\]/);
if (!bloco) {
  console.error("ERRO: não achei a lista A em public/sw.js");
  process.exit(1);
}
const todos = new Set(
  [...bloco[1].matchAll(/'([^']+)'/g)]
    .map((m) => m[1])
    .filter((f) => f !== "./"),
);

const varre = (dir) => {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) varre(p);
    else if (p.endsWith(".js") && !p.includes("vendor"))
      for (const m of readFileSync(p, "utf8").matchAll(/from\s+"(\.[^"]+)"/g))
        todos.add(
          relative(pub, resolve(dirname(p), m[1])).replaceAll("\\", "/"),
        );
  }
};
varre(join(pub, "js"));

const faltam = [...todos].filter((f) => !existsSync(join(pub, f)));
if (faltam.length) {
  console.error("ERRO: arquivos ausentes em public/: " + faltam.join(", "));
  process.exit(1);
}
console.log([...todos].join(" "));
