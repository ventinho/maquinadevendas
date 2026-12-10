import { test } from "node:test";
import assert from "node:assert/strict";
import { pairSlug, parsePair } from "./compare.ts";

test("pairSlug is order independent", () => {
  assert.equal(pairSlug("zeta", "alpha"), "alpha-vs-zeta");
  assert.equal(pairSlug("alpha", "zeta"), "alpha-vs-zeta");
});

test("parsePair only accepts the canonical order and tolerates -vs- inside a slug", () => {
  assert.deepEqual(parsePair("alpha-vs-zeta"), [["alpha", "zeta"]]);
  assert.deepEqual(parsePair("zeta-vs-alpha"), []);
  assert.deepEqual(parsePair("alpha-vs-same-vs-zeta"), [["alpha", "same-vs-zeta"], ["alpha-vs-same", "zeta"]]);
  assert.deepEqual(parsePair("alpha-vs-"), []);
  assert.deepEqual(parsePair("alpha"), []);
});
