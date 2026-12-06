import { test } from "node:test";
import assert from "node:assert/strict";
import { isBlockedIp } from "./safe-fetch.ts";

test("bloqueia endereços internos", () => {
  for (const ip of ["127.0.0.1", "10.1.2.3", "172.16.0.1", "172.31.255.255", "192.168.1.1", "169.254.169.254", "100.64.0.1", "0.0.0.0", "224.0.0.1", "::1", "::", "fc00::1", "fd12::1", "fe80::1", "::ffff:10.0.0.1", "::ffff:127.0.0.1", "nao-e-ip"])
    assert.ok(isBlockedIp(ip), ip);
});

test("aceita endereços públicos", () => {
  for (const ip of ["8.8.8.8", "172.32.0.1", "100.128.0.1", "1.1.1.1", "2606:4700:4700::1111", "::ffff:8.8.8.8"])
    assert.ok(!isBlockedIp(ip), ip);
});
