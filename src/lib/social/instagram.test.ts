import { test } from "node:test";
import assert from "node:assert/strict";
import { carouselRequests, containerRequest, instagramConfig, mapContainerStatus } from "./instagram.ts";

const env = { INSTAGRAM_USER_ID: "123", INSTAGRAM_ACCESS_TOKEN: "tok", PUBLIC_BASE_URL: "https://x.example.com/" };

test("sem credenciais ou sem URL https não está configurado", () => {
  assert.equal(instagramConfig({}), null);
  assert.equal(instagramConfig({ ...env, PUBLIC_BASE_URL: "http://x.example.com" }), null);
});

test("pedido do contentor Reels", () => {
  const cfg = instagramConfig(env)!;
  const r = containerRequest(cfg, "vabc", "hello");
  assert.equal(r.url, "https://graph.instagram.com/v27.0/123/media");
  assert.equal(r.body.get("media_type"), "REELS");
  assert.equal(r.body.get("video_url"), "https://x.example.com/api/videos/vabc");
  assert.equal(instagramConfig({ ...env, INSTAGRAM_API_HOST: "graph.facebook.com" })!.host, "graph.facebook.com");
  assert.equal(instagramConfig({ ...env, INSTAGRAM_API_HOST: "evil.com" })!.host, "graph.instagram.com");
});

test("estados do contentor", () => {
  assert.equal(mapContainerStatus("IN_PROGRESS"), "wait");
  assert.equal(mapContainerStatus("FINISHED"), "ready");
  assert.equal(mapContainerStatus("ERROR"), "failed");
  assert.equal(mapContainerStatus("EXPIRED"), "failed");
});

test("pedidos do carrossel: uma imagem por slide, legenda só no contentor", () => {
  const r = carouselRequests(instagramConfig(env)!, "vabc", 3, "hello");
  assert.equal(r.items.length, 3);
  assert.equal(r.items[2].get("image_url"), "https://x.example.com/api/videos/vabc/slides/3");
  assert.equal(r.items[0].get("is_carousel_item"), "true");
  assert.equal(r.items[0].get("caption"), null);
  const c = r.carousel(["1", "2", "3"]);
  assert.equal(c.get("media_type"), "CAROUSEL");
  assert.equal(c.get("children"), "1,2,3");
  assert.equal(c.get("caption"), "hello");
});
