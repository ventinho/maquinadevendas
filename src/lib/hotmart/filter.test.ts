import { test } from "node:test";
import assert from "node:assert/strict";
import { findHotlink, parseSearch, preFilter } from "./filter.ts";

const item = (ucode: string, type: number, pct: number, name = "Notion Templates for Teams") =>
  ({ product: { ucode, name, image: "https://static-media.hotmart.com/x.png", price: { value: 30, currency: "USD" }, format: "format.templates.name" }, affiliation: { type, commission: { percentage: pct } }, producer: { ucode: "p1" } });

test("parseSearch keeps one entry per product and survives bad bodies", () => {
  const body = JSON.stringify({ content: [item("a", 0, 40), item("a", 0, 40), item("b", 1, 30), { product: {} }] });
  const out = parseSearch([body, "not json"]);
  assert.equal(out.length, 2);
  assert.equal(out.find((e) => e.ucode === "a")?.open, true);
  assert.equal(out.find((e) => e.ucode === "b")?.open, false);
});

test("preFilter wants open affiliation, a real commission and price, no banned topics", () => {
  const [open, moderated] = parseSearch([JSON.stringify({ content: [item("a", 0, 40), item("b", 1, 40)] })]);
  assert.equal(preFilter(open, 30), true);
  assert.equal(preFilter(moderated, 30), false);
  assert.equal(preFilter(open, 5), false);
  assert.equal(preFilter(open, null), false);
  assert.equal(preFilter({ ...open, commission: 0 }, 30), false);
  assert.equal(preFilter({ ...open, name: "Forex trading signals" }, 30), false);
});

test("findHotlink reads a go.hotmart.com link", () => {
  assert.equal(findHotlink('{"link":"https://go.hotmart.com/X1234Y?dp=1"}'), "https://go.hotmart.com/X1234Y");
  assert.equal(findHotlink("nothing here"), null);
});
