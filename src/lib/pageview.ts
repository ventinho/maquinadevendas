// Pure helpers for the page-view counter (node:test loads this file).

export const BOT_UA = /bot|crawl|spider|slurp|preview|facebookexternalhit|curl|wget|python|headless|lighthouse|monitor/i;

export function deviceOf(ua: string): "mobile" | "tablet" | "desktop" {
  if (/ipad|tablet|(android(?!.*mobile))/i.test(ua)) return "tablet";
  if (/mobi|iphone|android/i.test(ua)) return "mobile";
  return "desktop";
}

/** Host of the page the visitor came from, without www; null for direct visits and for our own pages. */
export function referrerHostOf(referrer: unknown, ownHost: string): string | null {
  if (typeof referrer !== "string" || !referrer) return null;
  try {
    const u = new URL(referrer);
    if (!/^https?:$/.test(u.protocol)) return null;
    const host = u.hostname.toLowerCase().replace(/^www\./, "");
    return host === ownHost.replace(/^www\./, "") ? null : host.slice(0, 120);
  } catch {
    return null;
  }
}

/** A public path worth counting: "/", "/fr/b2b-saas/x"; never the admin, the API or files. */
export function countablePath(p: unknown): string | null {
  if (typeof p !== "string" || !p.startsWith("/") || p.length > 300) return null;
  if (/^\/(admin|api|_next)(\/|$)/.test(p) || /\.[a-z0-9]{2,5}$/i.test(p)) return null;
  return p.replace(/\/+$/, "") || "/";
}
