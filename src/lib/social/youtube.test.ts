import { test } from "node:test";
import assert from "node:assert/strict";
import { youtubeBody, youtubeDescription, youtubeLink, youtubeTitle } from "./youtube.ts";

test("link com UTMs do YouTube, sem PUBLIC_BASE_URL não há link", () => {
  assert.equal(youtubeLink("https://x.example.com/", "b2b-saas", "acme-crm"), "https://x.example.com/b2b-saas/acme-crm?utm_source=youtube&utm_medium=shorts&utm_campaign=acme-crm");
  assert.equal(youtubeLink(undefined, "b2b-saas", "acme-crm"), null);
});

test("título: termina em #Shorts, no máximo 100 caracteres, sem < nem >", () => {
  assert.equal(youtubeTitle("Acme CRM"), "Acme CRM #Shorts");
  const t = youtubeTitle("<b>" + "x".repeat(200));
  assert.ok(t.length <= 100 && t.endsWith(" #Shorts") && !/[<>]/.test(t));
});

test("descrição: aviso de afiliado primeiro, link do nosso produto, sem < nem >", () => {
  const d = youtubeDescription("A CRM <b>for</b> small teams.", youtubeLink("https://x.example.com", "b2b-saas", "acme"), ["crm"]);
  assert.ok(d.startsWith("#ad · Contains affiliate links."));
  assert.match(d, /utm_source=youtube&utm_medium=shorts/);
  assert.ok(!/[<>]/.test(d));
});

test("corpo: público, não é para crianças, conteúdo sintético, categoria por nicho", () => {
  const b = youtubeBody("T #Shorts", "d", "womens-wellness");
  assert.equal(b.snippet.categoryId, "26");
  assert.equal(youtubeBody("T", "d", "b2b-saas").snippet.categoryId, "28");
  assert.deepEqual(b.status, { privacyStatus: "public", selfDeclaredMadeForKids: false, containsSyntheticMedia: true });
});
