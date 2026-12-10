import { test } from "node:test";
import assert from "node:assert/strict";
import { ACTIVES, RULES, checkLayering } from "./skincare.ts";

test("rules only reference known actives and have unique ids", () => {
  const known = new Set<string>(ACTIVES);
  for (const r of RULES) for (const a of [...r.a, ...r.b]) assert.ok(known.has(a), `${r.id}: ${a}`);
  assert.equal(new Set(RULES.map((r) => r.id)).size, RULES.length);
});

test("retinoid with an exfoliant is flagged first and asks for sunscreen", () => {
  const r = checkLayering(["retinoid", "aha", "niacinamide"]);
  assert.equal(r.matches[0].id, "retinoid-exfoliant");
  assert.deepEqual(r.matches[0].actives, ["retinoid", "aha"]);
  assert.ok(r.matches.some((m) => m.id === "niacinamide-actives" && m.level === "ok"));
  assert.equal(r.sun, "needed");
  assert.equal(checkLayering(["retinoid", "sunscreen"]).sun, "ok");
});

test("single or unrelated actives give no notes", () => {
  assert.deepEqual(checkLayering(["hyaluronic"]), { matches: [], sun: null });
  assert.equal(checkLayering(["niacinamide", "peptides"]).matches.length, 0);
});
