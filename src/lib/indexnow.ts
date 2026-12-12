import { SITE_URL } from "@/lib/site";
import { LOCALES, localePath } from "@/lib/i18n/config";

/** IndexNow (Bing, Yandex, Seznam, Naver…): public by design, proven by public/<key>.txt. Google does not use it. */
export const INDEXNOW_KEY = "dd4b77d83683fc72768501325b380e00";

const abs = (path: string) => LOCALES.map((l) => { const p = localePath(l, path); return `${SITE_URL}${p === "/" ? "" : p}`; });

/** Tells IndexNow that these pages (every locale) changed. Never throws. */
export async function pingPaths(paths: string[]): Promise<void> {
  const host = new URL(SITE_URL).hostname;
  if (host === "localhost" || host.endsWith(".localhost") || process.env.NODE_ENV !== "production") return;
  try {
    const res = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "content-type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host, key: INDEXNOW_KEY, keyLocation: `${SITE_URL}/${INDEXNOW_KEY}.txt`, urlList: paths.flatMap(abs) }),
      signal: AbortSignal.timeout(10_000),
    });
    // 200 and 202 both mean accepted.
    if (!res.ok) console.error(`indexnow: HTTP ${res.status}`);
  } catch (e) {
    console.error("indexnow: falhou", e instanceof Error ? e.message : e);
  }
}
