import { test } from "node:test";
import assert from "node:assert/strict";
import { composeCaption, DISCLOSURE, normalizeHashtags, productLink, trackedLink } from "./caption.ts";

test("legenda: aviso de afiliado, texto, link e hashtags, por esta ordem", () => {
  const link = productLink("https://x.example.com/", "b2b-saas", "acme-crm", "tiktok");
  assert.equal(link, "https://x.example.com/b2b-saas/acme-crm?utm_source=tiktok&utm_medium=social_video&utm_campaign=acme-crm");
  const c = composeCaption("A CRM for small teams.", link, ["crm", "#Small Business"]);
  assert.equal(c, `${DISCLOSURE}\n\nA CRM for small teams.\n\nFull comparison and offer: ${link}\n\n#crm #SmallBusiness`);
});

test("sem PUBLIC_BASE_URL não há link; nunca passa de 2200 caracteres", () => {
  assert.equal(productLink(undefined, "b2b-saas", "a", "instagram"), null);
  assert.equal(trackedLink("", "p1"), null);
  assert.equal(trackedLink("https://x.io/", "p1"), "https://x.io/api/outbound/p1");
  const c = composeCaption("x".repeat(5000), null, ["a"]);
  assert.ok(!c.includes("Full comparison"));
  assert.ok(c.includes(DISCLOSURE));
  assert.ok(c.length <= 2200);
});

test("hashtags: limpa, remove #ad e duplicados", () => {
  assert.deepEqual(normalizeHashtags(["#ad", "Tools", "tools", "!!"]), ["#Tools", "#tools"]);
});
