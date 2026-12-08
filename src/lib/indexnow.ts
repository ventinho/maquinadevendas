import { prisma } from "@/lib/prisma";
import { SITE_URL, nicheSlug } from "@/lib/site";
import { LOCALES, localePath } from "@/lib/i18n/config";

/** IndexNow (Bing, Yandex, Seznam, Naver…): public by design, proven by public/<key>.txt. Google does not use it. */
export const INDEXNOW_KEY = "dd4b77d83683fc72768501325b380e00";

const abs = (path: string) => LOCALES.map((l) => { const p = localePath(l, path); return `${SITE_URL}${p === "/" ? "" : p}`; });

/** Tells IndexNow that a product page (and the pages that list it) changed. Never throws. */
export async function pingProduct(productId: string): Promise<void> {
  const host = new URL(SITE_URL).hostname;
  if (host === "localhost" || host.endsWith(".localhost") || process.env.NODE_ENV !== "production") return;
  const p = await prisma.product.findUnique({ where: { id: productId }, select: { niche: true, slug: true } }).catch(() => null);
  if (!p) return;
  const niche = nicheSlug(p.niche);
  const urlList = [...abs(`/${niche}/${p.slug}`), ...abs(`/${niche}`), ...abs("/")];
  try {
    const res = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "content-type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host, key: INDEXNOW_KEY, keyLocation: `${SITE_URL}/${INDEXNOW_KEY}.txt`, urlList }),
      signal: AbortSignal.timeout(10_000),
    });
    // 200 and 202 both mean accepted.
    if (!res.ok) console.error(`indexnow: HTTP ${res.status}`);
  } catch (e) {
    console.error("indexnow: falhou", e instanceof Error ? e.message : e);
  }
}
