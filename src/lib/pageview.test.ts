import { test } from "node:test";
import assert from "node:assert/strict";
import { countablePath, deviceOf, referrerHostOf } from "./pageview.ts";

test("visitas: caminhos contados", () => {
  assert.equal(countablePath("/fr/b2b-saas/x/"), "/fr/b2b-saas/x");
  assert.equal(countablePath("/"), "/");
  assert.equal(countablePath("/admin/products"), null);
  assert.equal(countablePath("/api/pv"), null);
  assert.equal(countablePath("/icon-192.png"), null);
  assert.equal(countablePath("https://x.com/"), null);
});

test("visitas: origem e dispositivo", () => {
  assert.equal(referrerHostOf("https://www.instagram.com/p/1", "plainspecx.com"), "instagram.com");
  assert.equal(referrerHostOf("https://plainspecx.com/b2b-saas", "plainspecx.com"), null);
  assert.equal(referrerHostOf("", "plainspecx.com"), null);
  assert.equal(deviceOf("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0)"), "mobile");
  assert.equal(deviceOf("Mozilla/5.0 (Linux; Android 14; SM-X200) Safari"), "tablet");
  assert.equal(deviceOf("Mozilla/5.0 (Windows NT 10.0; Win64; x64)"), "desktop");
});
