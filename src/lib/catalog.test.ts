import { test } from "node:test";
import assert from "node:assert/strict";
import { specKeys, toComparable } from "./catalog.ts";

const base = { id: "p", title: "T", summary: "s", bestFor: "b", prosJson: ["a"], consJson: ["c"] };

test("list specs keep author order; object specs still work", () => {
  const a = toComparable({ ...base, specsJson: [{ label: "Starting price", value: "$0" }, { label: "Free plan", value: true }] });
  const b = toComparable({ ...base, id: "q", specsJson: { "Free plan": false, Storage: "20 GB" } });
  assert.deepEqual(a.specOrder, ["Starting price", "Free plan"]);
  assert.equal(b.specs["Free plan"], false);
  assert.deepEqual(specKeys([a, b]), ["Starting price", "Free plan", "Storage"]);
});

test("malformed JSON degrades to empty, never throws", () => {
  const p = toComparable({ ...base, specsJson: "oops", prosJson: [1, 2], consJson: null });
  assert.deepEqual(p.specOrder, []);
  assert.deepEqual(p.pros, []);
  assert.deepEqual(p.cons, []);
});
