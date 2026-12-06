import { test } from "node:test";
import assert from "node:assert/strict";
import { clip, fitSize, initials, linesNeeded } from "./typefit.ts";

test("fitSize: texto curto mantém o máximo, longo encolhe até caber", () => {
  assert.equal(fitSize("Short hook", 104, 60, 850, 3), 104);
  const long = "Automate repetitive workflows across your company";
  const s = fitSize(long, 104, 60, 850, 3);
  assert.ok(s < 104 && linesNeeded(long, s, 850) <= 3);
});

test("fitSize: palavra gigante não rebenta e cai no mínimo", () => {
  assert.equal(fitSize("x".repeat(80), 104, 60, 850, 2), 60);
});

test("initials: duas letras, símbolos ignorados", () => {
  assert.equal(initials("Clearday C15 Serum"), "CC");
  assert.equal(initials("  "), "?");
  assert.equal(initials("(Acme)"), "A");
});

test("clip: corta em palavra e acrescenta reticências; texto curto fica igual", () => {
  assert.equal(clip("Short", 10), "Short");
  assert.equal(clip("Northwind Enterprise Revenue Suite", 24), "Northwind Enterprise…");
  assert.ok(clip("x".repeat(50), 10).length === 10);
});
