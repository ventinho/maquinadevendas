import { test } from "node:test";
import assert from "node:assert/strict";
import { preFilter, promoLink, type Entry } from "./filter.ts";

const base: Entry = { id: "1", productId: 123, label: "AI Invoice Tool", type: "Software", description: "Invoicing for small teams.", salesPageUrl: "https://x.example.com/", price: 19, currency: "USD", commission: 40, createdAt: "2026-12-01", autoAccept: true, approved: false };

test("pré-filtro: software passa, suplementos, trading e sem https ficam de fora", () => {
  assert.equal(preFilter(base), true);
  assert.equal(preFilter({ ...base, type: "Supplements - health" }), false);
  assert.equal(preFilter({ ...base, label: "Forex Indicator Pro" }), false);
  assert.equal(preFilter({ ...base, description: "Burn fat with these gummies" }), false);
  assert.equal(preFilter({ ...base, salesPageUrl: "http://x.example.com/" }), false);
  assert.equal(preFilter({ ...base, price: 2.87 }), false, "produtos muito baratos ficam de fora");
  assert.equal(preFilter({ ...base, price: 10 }), true);
  assert.equal(preFilter({ ...base, autoAccept: false }), false, "vendedor que aprova à mão fica de fora");
  assert.equal(preFilter({ ...base, autoAccept: false, approved: true }), true);
});

test("link promocional da Digistore24 com o marcador do produto", () => {
  assert.equal(promoLink(782022), "https://www.checkout-ds24.com/redir/782022/ventinho175f/{product_id}");
});
