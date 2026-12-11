import { test } from "node:test";
import assert from "node:assert/strict";
import { nextStrikes } from "./strikes.ts";

test("a product is due only after 3 days in a row gone", () => {
  let s = nextStrikes({}, ["a"], [], "2026-12-11");
  assert.deepEqual(s.due, []);
  s = nextStrikes(s.strikes, ["a"], [], "2026-12-11"); // same day twice counts once
  assert.equal(s.strikes.a.n, 1);
  s = nextStrikes(s.strikes, ["a"], [], "2026-12-12");
  s = nextStrikes(s.strikes, ["a"], [], "2026-12-13");
  assert.deepEqual(s.due, ["a"]);
});

test("a fine day or a skipped day resets the count", () => {
  let s = nextStrikes({}, ["a", "b"], [], "2026-12-11");
  s = nextStrikes(s.strikes, ["a"], ["b"], "2026-12-12");
  assert.equal(s.strikes.b, undefined);
  s = nextStrikes(s.strikes, ["a"], [], "2026-12-14"); // 13th skipped
  assert.equal(s.strikes.a.n, 1);
});
