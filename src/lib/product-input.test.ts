import { test } from "node:test";
import assert from "node:assert/strict";
import { parseProductForm, parseSpecs, specsToText } from "./product-input.ts";

test("specs parse to typed list form and round-trip", () => {
  const specs = parseSpecs("Free plan: yes\nSeats: 10\nSSO: no\nPrice: from $8/mo");
  assert.deepEqual(specs, [
    { label: "Free plan", value: true },
    { label: "Seats", value: 10 },
    { label: "SSO", value: false },
    { label: "Price", value: "from $8/mo" },
  ]);
  assert.equal(specsToText(specs as never), "Free plan: yes\nSeats: 10\nSSO: no\nPrice: from $8/mo");
  assert.match(parseSpecs("no colon here") as string, /Rótulo: valor/);
});

const valid = {
  niche: "B2B_SAAS", tabId: "t1", slug: "acme-crm", title: "Acme CRM", summary: "A CRM.", bestFor: "Small teams",
  specs: "Free plan: yes", pros: "Fast\n\n Cheap ", cons: "No API", affiliateUrl: "https://acme.example/r?x=1",
  network: "Digistore24", payoutMethod: "PAYPAL", utmSource: "plainspecx", utmMedium: "tab_comparison",
  utmCampaign: "crm", commissionRate: "20", status: "DRAFT", imageUrl: "", priceLabel: " $12 / month ",
};
const form = (o: Record<string, string>) => {
  const f = new FormData();
  for (const [k, v] of Object.entries(o)) f.set(k, v);
  return f;
};

test("valid form becomes Prisma fields", () => {
  const r = parseProductForm(form(valid));
  assert.ok(r.ok);
  assert.deepEqual(r.data.prosJson, ["Fast", "Cheap"]);
  assert.equal(r.data.commissionRate, 20);
  assert.equal(r.data.imageUrl, null);
  assert.equal(r.data.priceLabel, "$12 / month");
});

test("image URL must be https", () => {
  const r = parseProductForm(form({ ...valid, imageUrl: "http://acme.example/a.png" }));
  assert.ok(!r.ok && r.errors.imageUrl);
  const ok = parseProductForm(form({ ...valid, imageUrl: "https://acme.example/a.png" }));
  assert.ok(ok.ok && ok.data.imageUrl === "https://acme.example/a.png");
});

test("rejects javascript: URLs, bad slugs and bad UTMs", () => {
  const r = parseProductForm(form({ ...valid, affiliateUrl: "javascript:alert(1)", slug: "Acme CRM", utmSource: "a b" }));
  assert.ok(!r.ok);
  assert.ok(r.errors.affiliateUrl && r.errors.slug && r.errors.utmSource);
});

test("per-locale affiliate links: empty ignored, invalid rejected", () => {
  const r = parseProductForm(form({ ...valid, affiliateUrl_fr: " https://acme.example/fr ", affiliateUrl_de: "" }));
  assert.ok(r.ok);
  assert.deepEqual(r.data.affiliateUrls, { fr: "https://acme.example/fr" });
  const bad = parseProductForm(form({ ...valid, affiliateUrl_es: "javascript:alert(1)" }));
  assert.ok(!bad.ok && bad.errors.affiliateUrl_es);
});
