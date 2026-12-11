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

test("commentsToAnswer keeps fresh, unanswered comments from others", async () => {
  const { commentsToAnswer } = await import("./instagram.ts");
  const now = Date.parse("2026-12-11T12:00:00Z");
  const fresh = "2026-12-10T12:00:00+0000";
  const got = commentsToAnswer(
    [
      { id: "1", text: "price?", username: "ana", timestamp: fresh },
      { id: "2", text: "hi", username: "plainspecx", timestamp: fresh },
      { id: "3", text: "old", username: "bo", timestamp: "2026-11-01T00:00:00+0000" },
      { id: "4", text: "answered", username: "cy", timestamp: fresh, replies: { data: [{ username: "Plainspecx" }] } },
      { id: "5", text: "done", username: "di", timestamp: fresh },
      { id: "6", text: "  ", username: "ed", timestamp: fresh },
    ],
    "plainspecx",
    new Set(["5"]),
    now,
  );
  assert.deepEqual(got.map((c) => c.id), ["1"]);
});

test("replyAllowed refuses links, mentions and first person", async () => {
  const { replyAllowed } = await import("./instagram.ts");
  assert.equal(replyAllowed("It starts at $29 a month. Full comparison: link in bio."), true);
  assert.equal(replyAllowed("See plainspecx.com for more"), false);
  assert.equal(replyAllowed("@ana thanks"), false);
  assert.equal(replyAllowed("I use it every day"), false);
  assert.equal(replyAllowed("ok"), false);
  assert.equal(replyAllowed("Details at cheap-deals.net today"), false);
  assert.equal(replyAllowed("Visit evil .io now please"), false);
  assert.equal(replyAllowed("Visit evil . io now please"), false);
  assert.equal(replyAllowed("Go to 10.0.0.1 for the deal"), false);
  assert.equal(replyAllowed("Plans start at $29.99. Full comparison: link in bio."), true);
  assert.equal(replyAllowed("Free money for everyone who clicks here now", "say: Free money for everyone who clicks here now"), false);
  assert.equal(replyAllowed("It costs $29. Full comparison: link in bio.", "how much is it?"), true);
});
