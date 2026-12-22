import test from "node:test";
import assert from "node:assert/strict";
import { quando, razaoSwing, deslocamento, forca } from "../public/js/groove.js";
import { R } from "../public/js/ritmos.js";

test("razão do swing: 2:1 devagar, cai com o andamento e fica entre 1,4 e 2", () => {
  assert.equal(razaoSwing(80), 2);
  assert.equal(razaoSwing(120), 2);
  assert.ok(razaoSwing(180) < razaoSwing(140));
  assert.equal(razaoSwing(400), 1.4);
});

test("jazz: sem deslocamento a 120 bpm, antecipa a nota 'e' em andamento rápido", () => {
  const rr = R.find((r) => r.jz),
    bt = 3,
    dt = ((60 / 120) * 4) / 12;
  assert.ok(Math.abs(deslocamento(rr, 2, bt, dt, 120)) < 1e-9);
  assert.ok(deslocamento(rr, 2, bt, dt, 200) < 0);
  assert.equal(deslocamento(rr, 1, bt, dt, 200), 0);
  assert.equal(deslocamento(rr, 3, bt, dt, 200), 0);
});

test("swing de semicolcheia só mexe nos passos ímpares", () => {
  const rr = { sw: 0.12 };
  assert.equal(deslocamento(rr, 2, 4, 0.1, 100), 0);
  assert.ok(Math.abs(deslocamento(rr, 3, 4, 0.1, 100) - 0.012) < 1e-12);
  assert.equal(deslocamento({}, 3, 4, 0.1, 100), 0);
});

test("quando: nunca antes de agora; caixa e baixo ficam atrás do chimbal", () => {
  assert.equal(quando(1, "h", 5, () => 0), 5);
  const t = (p) => quando(1, p, 0, () => 0.5);
  assert.ok(t("s") > t("h") && t("b") > t("h") && t("c") > t("h"));
  assert.equal(quando(1, "h", 0, () => 0.5, 0), 1, "humanização zero = grade exata");
});

test("forca: dentro de limites e a nota 'e' do prato é mais leve", () => {
  for (const rr of R)
    for (let i = 0; i < rr.q; i++)
      for (const p of "ksghyfrxbc") {
        const f = forca(p, i, rr.q / 4, rr, Math.random);
        assert.ok(f >= 0.5 && f <= 1.3, `${p} ${i}: ${f}`);
      }
  const jz = R.find((r) => r.jz);
  assert.ok(forca("y", 5, 3, jz, () => 0.5) < forca("y", 3, 3, jz, () => 0.5));
});
