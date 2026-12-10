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

test("visitas e cliques: robôs, scanners e admin não contam", async () => {
  const { isAutomated, isAdminRequest, visitorId } = await import("./pageview.ts");
  assert.equal(isAutomated("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Safari/537.36"), false);
  assert.equal(isAutomated("Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1"), false);
  assert.equal(isAutomated("Mozilla/5.0 (Linux; Android 12; Pixel 6) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Mobile Safari/537.36"), true);
  assert.equal(isAutomated("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/102.0.0.0 Safari/537.36"), true);
  assert.equal(isAutomated("Mozilla/5.0 (iPhone; CPU iPhone OS 13_2_3 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/13.0.3 Mobile/15E148 Safari/604.1"), true);
  assert.equal(isAutomated("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko; compatible; BuiltWith/1.4) Chrome/158.0.0.0 Safari/537.36"), true);
  assert.equal(isAutomated(""), true);
  assert.equal(isAdminRequest("a=1; __Host-admin_session=x", ["__Host-admin_session", "__Host-admin_device"]), true);
  assert.equal(isAdminRequest("cookie_consent=accepted", ["__Host-admin_session"]), false);
  assert.equal(isAdminRequest(null, ["__Host-admin_session"]), false);
  assert.equal(visitorId("s", "1.2.3.4", "ua", "2026-12-10"), visitorId("s", "1.2.3.4", "ua", "2026-12-10"));
  assert.notEqual(visitorId("s", "1.2.3.4", "ua", "2026-12-10"), visitorId("s", "1.2.3.4", "ua", "2026-12-11"));
});

test("cliques: só contam vindos de uma página do site", async () => {
  const { fromOwnPage } = await import("./pageview.ts");
  assert.equal(fromOwnPage("https://plainspecx.com/fr/b2b-saas/x", "plainspecx.com"), true);
  assert.equal(fromOwnPage("https://www.plainspecx.com/b2b-saas", "plainspecx.com"), true);
  assert.equal(fromOwnPage("https://plainspecx.com/api/outbound/abc", "plainspecx.com"), false);
  assert.equal(fromOwnPage("https://mail.example.com/", "plainspecx.com"), false);
  assert.equal(fromOwnPage(null, "plainspecx.com"), false);
});
