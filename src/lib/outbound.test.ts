import { test } from "node:test";
import assert from "node:assert/strict";
import { buildAffiliateUrl, hashIp } from "./outbound.ts";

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
