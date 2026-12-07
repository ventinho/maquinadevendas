const SKIP = /\.svg(\?|$)|logo|icon|favicon|sprite|pixel|badge|avatar|payment|paypal|visa|mastercard|trust|seal|guarantee|arrow|spinner|blank|placeholder|1x1|data:/i;

const attr = (tag: string, name: string) => new RegExp(`\\b${name}\\s*=\\s*["']([^"']+)["']`, "i").exec(tag)?.[1];

/** Product images on a sales page: og:image / twitter:image first, then large-looking <img>, as absolute https URLs. */
export function pageImages(html: string, baseUrl: string, max = 6): string[] {
  const found: string[] = [];
  const add = (raw?: string) => {
    if (!raw) return;
    try {
      const u = new URL(raw.trim().replace(/&amp;/g, "&"), baseUrl);
      if (u.protocol !== "https:" || SKIP.test(u.pathname) || found.includes(u.href)) return;
      found.push(u.href);
    } catch {
      // bad URL
    }
  };
  for (const m of html.matchAll(/<meta\b[^>]*>/gi)) {
    const key = attr(m[0], "property") ?? attr(m[0], "name") ?? "";
    if (/^(og:image(:secure_url)?|twitter:image)$/i.test(key)) add(attr(m[0], "content"));
  }
  for (const m of html.matchAll(/<img\b[^>]*>/gi)) {
    const w = Number(attr(m[0], "width") ?? 0);
    if (w && w < 200) continue; // icons and badges
    add(attr(m[0], "src") ?? attr(m[0], "data-src"));
    if (found.length >= max) break;
  }
  return found.slice(0, max);
}

/** The page an affiliate link lands on (marker filled, fragment dropped). */
export function landingUrl(affiliateUrl: string, productId: string): string {
  return affiliateUrl.replace(/\{product_id\}|%7Bproduct_id%7D/gi, encodeURIComponent(productId)).split("#")[0];
}

/** Fetches the sales page (public addresses only) and returns its text-bearing HTML and product images. */
export async function fetchSalesPage(url: string): Promise<{ html: string; finalUrl: string; images: string[] } | null> {
  const { publicFetch } = await import("@/lib/outreach/web"); // lazy: keeps this file loadable by node --test
  const r = await publicFetch(url, { maxBytes: 1_500_000, timeoutMs: 20_000, maxHops: 8 });
  if (!r || r.status >= 400 || !r.contentType.includes("html")) return null;
  return { html: r.body, finalUrl: r.finalUrl, images: pageImages(r.body, r.finalUrl) };
}
