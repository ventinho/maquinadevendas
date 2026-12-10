import { test } from "node:test";
import assert from "node:assert/strict";
import { containerRequest, instagramConfig, mapContainerStatus } from "./instagram.ts";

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
