import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import { isBlockedIp } from "@/lib/video/safe-fetch";

// Server-side fetch of third-party pages: http(s) on default ports only, every hop re-checked to resolve to public
// addresses (no SSRF into the VPS network), bounded time and size.
// shortcut: DNS rebinding between lookup() and connect is not prevented; acceptable for read-only GETs of public sites.

export type Fetched = { status: number; finalUrl: string; contentType: string; body: string };

async function isPublicUrl(u: URL): Promise<boolean> {
  if (!/^https?:$/.test(u.protocol) || (u.port && u.port !== "80" && u.port !== "443") || u.username || u.password) return false;
  const host = u.hostname.replace(/^\[|\]$/g, "");
  try {
    const addrs = isIP(host) ? [{ address: host }] : await lookup(host, { all: true });
    return addrs.length > 0 && !addrs.some((a) => isBlockedIp(a.address));
  } catch {
    return false;
  }
}

/** null when the URL is not public, DNS fails, the network fails or it times out. maxBytes 0 = do not read the body. */
export async function publicFetch(url: string, opts: { maxBytes?: number; timeoutMs?: number; maxHops?: number } = {}): Promise<Fetched | null> {
  const { maxBytes = 1_000_000, timeoutMs = 12_000, maxHops = 5 } = opts;
  try {
    const signal = AbortSignal.timeout(timeoutMs);
    let u = new URL(url);
    for (let hop = 0; hop <= maxHops; hop++) {
      if (!(await isPublicUrl(u))) return null;
      const res = await fetch(u, {
        redirect: "manual",
        signal,
        headers: { "user-agent": "Mozilla/5.0 (compatible; PlainspecBot/1.0; +comparison site)", accept: "text/html,application/xhtml+xml,*/*;q=0.8" },
      });
      const loc = res.headers.get("location");
      if (res.status >= 300 && res.status < 400 && loc) {
        await res.body?.cancel();
        u = new URL(loc, u);
        continue;
      }
      const contentType = res.headers.get("content-type")?.split(";")[0].trim().toLowerCase() ?? "";
      let body = "";
      if (maxBytes > 0 && res.body) {
        const chunks: Uint8Array[] = [];
        let total = 0;
        for await (const c of res.body as unknown as AsyncIterable<Uint8Array>) {
          total += c.length;
          chunks.push(c);
          if (total >= maxBytes) break;
        }
        body = Buffer.concat(chunks).subarray(0, maxBytes).toString("utf8");
      } else await res.body?.cancel();
      return { status: res.status, finalUrl: u.toString(), contentType, body };
    }
  } catch {
    // network error, timeout, bad URL
  }
  return null;
}
