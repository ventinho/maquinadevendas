import { test } from "node:test";
import assert from "node:assert/strict";
import { searchProducts } from "./search.ts";

const p = (title: string, bestFor = "", summary = "") => ({ title, bestFor, summary });
const catalogue = [p("Notion AI", "teams", "Notes and docs"), p("Crème Serum", "dry skin"), p("Docs Helper", "", "AI writing"), p("Hosting Pro")];

test("matches every word across title, bestFor and summary, ignoring case and accents", () => {
  assert.deepEqual(searchProducts(catalogue, "creme").map((x) => x.title), ["Crème Serum"]);
  assert.deepEqual(searchProducts(catalogue, "AI docs").map((x) => x.title), ["Notion AI", "Docs Helper"]);
  assert.deepEqual(searchProducts(catalogue, "notion hosting"), []);
});

test("title hits rank before body hits and the limit applies", () => {
  assert.equal(searchProducts(catalogue, "docs")[0].title, "Docs Helper");
  assert.equal(searchProducts(catalogue, "o", 2).length, 2);
  assert.deepEqual(searchProducts(catalogue, "   "), []);
});
