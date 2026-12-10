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

test("offerOf: só preços claros viram Offer", async () => {
  const { offerOf } = await import("./catalog.ts");
  assert.deepEqual(offerOf("$29 one-time"), { price: "29", priceCurrency: "USD" });
  assert.deepEqual(offerOf("€8.99 / month (220 credits)"), { price: "8.99", priceCurrency: "EUR" });
  assert.deepEqual(offerOf("£150"), { price: "150", priceCurrency: "GBP" });
  assert.equal(offerOf("Free; Pro $29/month"), null);
  assert.equal(offerOf("From $40/mo, billed yearly"), null);
  assert.equal(offerOf("$1,299"), null);
  assert.equal(offerOf(null), null);
});

test("faqProblems e hash: FAQ só entra no hash quando existe", async () => {
  const { faqProblems } = await import("./faq-core.ts");
  const { productSourceHash, factsHash } = await import("./translate-core.ts");
  const good = [
    { q: "What does Acme Planner include?", a: "Acme Planner includes a 28-day schedule, 39 recipes and weekly grocery lists in one PDF." },
    { q: "How much does Acme Planner cost?", a: "Acme Planner costs $27 as a one-time payment, according to the vendor page." },
    { q: "Who is Acme Planner for?", a: "Acme Planner suits busy adults who want a fixed weekly meal plan with shopping lists." },
  ];
  assert.deepEqual(faqProblems(good, "Acme Planner"), []);
  assert.ok(faqProblems([{ ...good[0], a: "You will love it, it cures stress and more things." }, good[1], good[2]], "Acme Planner").includes("primeira ou segunda pessoa"));
  assert.ok(faqProblems(good.slice(0, 2), "Acme Planner").includes("número de perguntas fora de 3 a 5"));
  const base = { summary: "s", bestFor: "b", priceLabel: null, specsJson: [], prosJson: [], consJson: [] };
  assert.equal(productSourceHash(base), productSourceHash({ ...base, faqJson: null }));
  assert.notEqual(productSourceHash(base), productSourceHash({ ...base, faqJson: good }));
  assert.equal(factsHash({ ...base, faqJson: good }), productSourceHash(base));
});

test("comparações: um só URL por par", async () => {
  const { pairSlug, parsePair } = await import("./compare.ts");
  assert.equal(pairSlug("tubemagic", "clickdesigns-x"), "clickdesigns-x-vs-tubemagic");
  assert.deepEqual(parsePair("clickdesigns-x-vs-tubemagic"), ["clickdesigns-x", "tubemagic"]);
  assert.equal(parsePair("tubemagic-vs-clickdesigns-x"), null);
  assert.equal(parsePair("a-vs-b-vs-c"), null);
  assert.equal(parsePair("a-vs-a"), null);
});
