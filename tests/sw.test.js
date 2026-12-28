import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

test("todo módulo importado pelo site está na lista de cache do sw.js", () => {
  const pub = new URL("../public/", import.meta.url);
  const sw = readFileSync(new URL("sw.js", pub), "utf8");
  for (const f of readdirSync(new URL("js/", pub)).filter((f) => f.endsWith(".js"))) {
    const fonte = readFileSync(new URL(`js/${f}`, pub), "utf8");
    for (const [, m] of fonte.matchAll(/from\s+"\.\/([^"]+)"/g))
      assert.ok(sw.includes(`'js/${m}'`), `${m} (importado por ${f})`);
  }
});
