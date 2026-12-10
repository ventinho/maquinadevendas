import { test } from "node:test";
import assert from "node:assert/strict";
import { ownImage, pinBody, pinDescription, pinTitle, pinterestBoard, pinterestLink } from "./pinterest.ts";

test("link com UTMs do Pinterest", () => {
  assert.equal(pinterestLink("https://x.example.com/", "womens-wellness", "glow"), "https://x.example.com/womens-wellness/glow?utm_source=pinterest&utm_medium=pin&utm_campaign=glow");
  assert.equal(pinterestLink("", "b2b-saas", "a"), null);
});

test("board por nicho: só ids numéricos, sem board o nicho é ignorado", () => {
  const env = { PINTEREST_BOARD_B2B: " 123 ", PINTEREST_BOARD_WELLNESS: "my-board" };
  assert.equal(pinterestBoard("b2b-saas", env), "123");
  assert.equal(pinterestBoard("womens-wellness", env), null);
});

test("só se fixa a imagem guardada no próprio site", () => {
  assert.equal(ownImage("https://x.example.com/api/images/ab.png", "https://x.example.com/"), "https://x.example.com/api/images/ab.png");
  assert.equal(ownImage("https://vendor.com/a.png", "https://x.example.com"), null);
  assert.equal(ownImage(null, "https://x.example.com"), null);
});

test("título até 100 e descrição até 800 caracteres, com o aviso de afiliado primeiro", () => {
  assert.equal(pinTitle("x".repeat(150)).length, 100);
  const d = pinDescription("s".repeat(900), "small teams");
  assert.ok(d.length <= 800 && d.startsWith("#ad · Contains affiliate links."));
  const b = pinBody({ boardId: "1", title: "Acme", summary: "A CRM.", bestFor: "small teams", image: "https://x/api/images/a.png", link: "https://x/b2b-saas/acme" });
  assert.deepEqual(b.media_source, { source_type: "image_url", url: "https://x/api/images/a.png" });
  assert.match(b.description, /Best for: small teams/);
});
