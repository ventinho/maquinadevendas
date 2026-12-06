import { lookup } from "node:dns/promises";
import { BlockList, isIP } from "node:net";

const blocked = new BlockList();
for (const [net, bits] of [
  ["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8], ["169.254.0.0", 16], ["172.16.0.0", 12],
  ["192.0.0.0", 24], ["192.168.0.0", 16], ["198.18.0.0", 15], ["224.0.0.0", 4], ["240.0.0.0", 4],
] as const) blocked.addSubnet(net, bits, "ipv4");
for (const [net, bits] of [["::", 128], ["::1", 128], ["64:ff9b::", 96], ["64:ff9b:1::", 48], ["2002::", 16], ["fc00::", 7], ["fe80::", 10], ["ff00::", 8]] as const) blocked.addSubnet(net, bits, "ipv6");

/** True for loopback, private, link-local, CGNAT, multicast, reserved and unspecified addresses (IPv4, IPv6, IPv4-mapped). */
export function isBlockedIp(ip: string): boolean {
  const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(ip);
  const addr = mapped ? mapped[1] : ip.replace(/^\[|\]$/g, "");
  const family = isIP(addr);
  if (!family) return true;
  return blocked.check(addr, family === 4 ? "ipv4" : "ipv6");
}

const TYPES = /^image\/(png|jpe?g|webp|gif)$/;

/**
 * https :443 only, max 3 manual redirects (each re-validated), every resolved address must be public,
 * image content-type only, body capped while streaming. Returns a data URI, or undefined on any problem.
 * shortcut: DNS rebinding between lookup() and connect is not prevented; acceptable because only the admin triggers renders.
 */
export async function fetchImageDataUri(url: string, maxBytes = 5 * 1024 * 1024): Promise<string | undefined> {
  try {
    const deadline = AbortSignal.timeout(8000);
    let u = new URL(url);
    for (let hop = 0; hop <= 3; hop++) {
      if (u.protocol !== "https:" || (u.port && u.port !== "443")) return undefined;
      const host = u.hostname.replace(/^\[|\]$/g, "");
      const addrs = isIP(host) ? [{ address: host }] : await lookup(host, { all: true });
      if (addrs.length === 0 || addrs.some((a) => isBlockedIp(a.address))) return undefined;

      const res = await fetch(u, { redirect: "manual", signal: deadline });
      if (res.status >= 300 && res.status < 400) {
        const loc = res.headers.get("location");
        if (!loc) return undefined;
        u = new URL(loc, u);
        continue;
      }
      const type = res.headers.get("content-type")?.split(";")[0].trim().toLowerCase() ?? "";
      if (!res.ok || !TYPES.test(type) || !res.body) return undefined;
      const chunks: Uint8Array[] = [];
      let total = 0;
      for await (const c of res.body as unknown as AsyncIterable<Uint8Array>) {
        total += c.length;
        if (total > maxBytes) return undefined;
        chunks.push(c);
      }
      return `data:${type};base64,${Buffer.concat(chunks).toString("base64")}`;
    }
  } catch {
    // any failure means "use the lettered tile"
  }
  return undefined;
}
