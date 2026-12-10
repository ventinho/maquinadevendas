import { test } from "node:test";
import assert from "node:assert/strict";
import { productSourceHash, tabSourceHash, validateLocale, outputSchema } from "./translate-core.ts";

const src = {
  summary: "A CRM.",
  bestFor: "Small teams",
  priceLabel: "$12 / month",
  specsJson: [{ label: "Free plan", value: true }, { label: "Seats", value: 5 }, { label: "Support", value: "Email only" }],
  prosJson: ["Fast setup"],
  consJson: ["No phone support", "Few integrations"],
};
const ok = {
  summary: "Un CRM.",
  bestFor: "Petites equipes",
  priceLabel: "$12 / mois",
  specs: [{ label: "Offre gratuite", value: "yes" }, { label: "Postes", value: "5" }, { label: "Assistance", value: "Par e-mail uniquement" }],
  pros: ["Mise en route rapide"],
  cons: ["Pas d'assistance telephonique", "Peu d'integrations"],
  faq: [],
  tabName: "CRM",
};

test("hash ignores key order and detects any change", () => {
  const h = productSourceHash(src);
  assert.equal(h, productSourceHash({ ...src, specsJson: [{ value: true, label: "Free plan" }, ...src.specsJson.slice(1)] }));
  assert.notEqual(h, productSourceHash({ ...src, priceLabel: "$13 / month" }));
  assert.equal(tabSourceHash("CRM"), tabSourceHash("CRM"));
  assert.notEqual(tabSourceHash("CRM"), tabSourceHash("Email"));
});

test("valid output keeps non-string spec values from the source", () => {
  const r = validateLocale(src, ok);
  assert.ok(r.ok);
  assert.deepEqual(r.data.specs.map((s) => s.value), [true, 5, "Par e-mail uniquement"]);
});

test("length, price and blank checks reject bad output", () => {
  assert.equal(validateLocale(src, { ...ok, pros: [] }).ok, false);
  assert.equal(validateLocale(src, { ...ok, specs: ok.specs.slice(1) }).ok, false);
  assert.equal(validateLocale(src, { ...ok, priceLabel: null }).ok, false);
  assert.equal(validateLocale({ ...src, priceLabel: null }, ok).ok, false);
  assert.equal(validateLocale(src, { ...ok, summary: " " }).ok, false);
});

test("outputSchema requires every requested locale", () => {
  const s = outputSchema(["fr", "de"]);
  assert.equal(s.safeParse({ fr: ok }).success, false);
  assert.equal(s.safeParse({ fr: ok, de: ok }).success, true);
});
