import { test } from "node:test";
import assert from "node:assert/strict";
import { affiliateUrlFor, buildAffiliateUrl, hashIp } from "./outbound.ts";

const base = { utmSource: "portal", utmMedium: "tab_comparison", utmCampaign: "crm" };

test("anexa UTMs e preserva parâmetros existentes", () => {
  const url = buildAffiliateUrl({ ...base, affiliateUrl: "https://example.com/go?ref=abc&utm_source=old" });
  assert.equal(url?.searchParams.get("ref"), "abc");
  assert.equal(url?.searchParams.get("utm_source"), "portal");
  assert.equal(url?.searchParams.get("utm_medium"), "tab_comparison");
  assert.equal(url?.searchParams.get("utm_campaign"), "crm");
});

test("recusa URLs não http(s) ou inválidos", () => {
  assert.equal(buildAffiliateUrl({ ...base, affiliateUrl: "javascript:alert(1)" }), null);
  assert.equal(buildAffiliateUrl({ ...base, affiliateUrl: "not a url" }), null);
});

test("hashIp usa o IP acrescentado pelo proxy (último) e exige salt", () => {
  const forged = new Headers({ "x-forwarded-for": "6.6.6.6, 1.2.3.4" });
  delete process.env.IP_HASH_SALT;
  assert.equal(hashIp(forged), null);
  process.env.IP_HASH_SALT = "salt";
  const a = hashIp(forged);
  assert.match(a ?? "", /^[0-9a-f]{64}$/);
  assert.equal(a, hashIp(new Headers({ "x-forwarded-for": "1.2.3.4" })), "a entrada forjada é ignorada");
});

test("{product_id} no URL passa a ser o ID do produto", () => {
  const url = buildAffiliateUrl({ ...base, id: "prod 1", affiliateUrl: "https://example.com/go?subId1={product_id}" });
  assert.equal(url?.searchParams.get("subId1"), "prod 1");
});

test("subid automático por rede, sem pisar o que já está no URL", () => {
  const id = "cmabc1234567890abcdefghij"; // 25 caracteres, como um cuid
  assert.equal(buildAffiliateUrl({ ...base, id, network: "Impact", affiliateUrl: "https://x.com/a" })?.searchParams.get("subId1"), id);
  assert.equal(buildAffiliateUrl({ ...base, id, network: "CJ", affiliateUrl: "https://x.com/a?sid=meu" })?.searchParams.get("sid"), "meu");
  const marked = buildAffiliateUrl({ ...base, id, network: "Impact", affiliateUrl: "https://x.com/a?subId2={product_id}" });
  assert.equal(marked?.searchParams.get("subId2"), id);
  assert.equal(marked?.searchParams.has("subId1"), false);
  assert.equal(buildAffiliateUrl({ ...base, id, network: "Digistore24", affiliateUrl: "https://x.com/a" })?.search.includes(id), false);
});

test("affiliateUrlFor usa o link da língua e cai no principal", () => {
  const p = { affiliateUrl: "https://x.com/en", affiliateUrls: { fr: "https://x.com/fr" } };
  assert.equal(affiliateUrlFor(p, "fr"), "https://x.com/fr");
  assert.equal(affiliateUrlFor(p, "de"), "https://x.com/en");
  assert.equal(affiliateUrlFor(p, null), "https://x.com/en");
  assert.equal(affiliateUrlFor(p, "__proto__"), "https://x.com/en");
});
