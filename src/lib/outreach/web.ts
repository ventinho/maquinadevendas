import { lookup as dnsLookup, type LookupAddress } from "node:dns";
import { lookup } from "node:dns/promises";
import http from "node:http";
import https from "node:https";
import { isIP, type LookupFunction } from "node:net";
import { isBlockedIp } from "@/lib/video/safe-fetch";

// Server-side fetch of third-party pages: http(s) on default ports only, every hop re-checked to resolve to public
// addresses (no SSRF into the VPS network), bounded time and size. The address is checked again inside the socket's
// own DNS lookup, so a rebinding domain cannot swap in a private IP between the check and the connection.

const safeLookup = ((host: string, opts: { all?: boolean }, cb: (err: Error | null, a: string | LookupAddress[], f?: number) => void) =>
  dnsLookup(host, { ...opts, all: true }, (err, list) => {
    if (err) return cb(err, "", 4);
    if (!list.length || list.some((a) => isBlockedIp(a.address))) return cb(new Error("blocked address"), "", 4);
    return opts.all ? cb(null, list) : cb(null, list[0].address, list[0].family);
  })) as unknown as LookupFunction;

const HEADERS = { "user-agent": "Mozilla/5.0 (compatible; PlainspecxBot/1.0; +comparison site)", accept: "text/html,application/xhtml+xml,*/*;q=0.8" };

// Some shops reset the connection for any bot user agent: the link audit retries as a plain browser.
const BROWSER_UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";

function get(u: URL, signal: AbortSignal, asBrowser = false): Promise<http.IncomingMessage> {
  return new Promise((resolve, reject) => {
    const headers = asBrowser ? { ...HEADERS, "user-agent": BROWSER_UA } : HEADERS;
    const req = (u.protocol === "https:" ? https : http).request(u, { method: "GET", signal, lookup: safeLookup, headers }, resolve);
    req.on("error", reject);
    req.end();
  });
}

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
export async function publicFetch(url: string, opts: { maxBytes?: number; timeoutMs?: number; maxHops?: number; asBrowser?: boolean } = {}): Promise<Fetched | null> {
  const { maxBytes = 1_000_000, timeoutMs = 12_000, maxHops = 5, asBrowser = false } = opts;
  try {
    const signal = AbortSignal.timeout(timeoutMs);
    let u = new URL(url);
    for (let hop = 0; hop <= maxHops; hop++) {
      if (!(await isPublicUrl(u))) return null;
      const res = await get(u, signal, asBrowser);
      const status = res.statusCode ?? 0;
      const loc = res.headers.location;
      if (status >= 300 && status < 400 && loc) {
        res.destroy();
        u = new URL(loc, u);
        continue;
      }
      const contentType = res.headers["content-type"]?.split(";")[0].trim().toLowerCase() ?? "";
      let body = "";
      if (maxBytes > 0) {
        const chunks: Buffer[] = [];
        let total = 0;
        for await (const c of res as AsyncIterable<Buffer>) {
          total += c.length;
          chunks.push(c);
          if (total >= maxBytes) break;
        }
        body = Buffer.concat(chunks).subarray(0, maxBytes).toString("utf8");
      }
      res.destroy();
      return { status, finalUrl: u.toString(), contentType, body };
    }
  } catch {
    // network error, timeout, bad URL
  }
  return null;
}
