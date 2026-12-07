import { test } from "node:test";
import assert from "node:assert/strict";
import { landingUrl, pageImages } from "./page-images.ts";

test("og:image primeiro, depois imagens grandes; ignora ícones, svg e http", () => {
  const html = `<meta property="og:image" content="/img/hero.jpg"><meta name="twitter:image" content="https://cdn.x.com/a.png">
    <img src="/logo.png"><img src="https://x.com/b.webp" width="80"><img src="/shot.png" width="900"><img src="http://x.com/c.jpg">
    <img src="/arrow.svg"><img data-src="/lazy.jpg">`;
  assert.deepEqual(pageImages(html, "https://x.com/page"), [
    "https://x.com/img/hero.jpg",
    "https://cdn.x.com/a.png",
    "https://x.com/shot.png",
    "https://x.com/lazy.jpg",
  ]);
});

test("landingUrl preenche o marcador e tira o fragmento", () => {
  assert.equal(landingUrl("https://x.com/p#aff=me&cam={product_id}", "id1"), "https://x.com/p");
  assert.equal(landingUrl("https://www.digistore24.com/redir/1/me/{product_id}", "id1"), "https://www.digistore24.com/redir/1/me/id1");
});
