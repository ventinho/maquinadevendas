import { test } from "node:test";
import assert from "node:assert/strict";
import { scopeLine, specKeys, toComparable } from "./catalog.ts";

test("scopeLine lists all facts up to four, keeps acronyms, and never fakes a complete list", () => {
  assert.equal(
    scopeLine(3, ["SPF", "Filter type", "pH", "Size"]),
    "3 products compared on SPF, filter type, pH and size, plus the main trade-off of each.",
  );
  assert.equal(
    scopeLine(4, ["Starting price", "Paid plan", "Free plan", "Email sequences", "Native invoicing", "Seat limit"]),
    "4 products compared on 6 facts, including starting price, paid plan and free plan, plus the main trade-off of each.",
  );
  assert.equal(scopeLine(1, []), "1 product compared, with the main trade-off of each.");
});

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
