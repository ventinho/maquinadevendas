import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { nicheSlug } from "@/lib/site";
import { DEFAULT_LOCALE, isLocale, localePath } from "@/lib/i18n/config";
import { localizeProducts } from "@/lib/i18n/content";
import { SEARCH_MAX, SEARCH_MIN, searchProducts } from "@/lib/search";

// One catalogue read per minute per process, so typing (or a flood of requests) never drains the DB pool.
// shortcut: per-process cache; a newly published product shows up in search within 60 s.
const select = { id: true, niche: true, slug: true, title: true, summary: true, bestFor: true, priceLabel: true, imageUrl: true, specsJson: true, prosJson: true, consJson: true } as const;
type Row = Awaited<ReturnType<typeof load>>[number];
const load = () => prisma.product.findMany({ where: { status: "PUBLISHED" }, select, orderBy: [{ clicksCount: "desc" }, { title: "asc" }] });
let cache: { at: number; rows: Promise<Row[]> } | null = null;
function catalogue(): Promise<Row[]> {
  if (!cache || Date.now() - cache.at > 60_000) {
    const entry = { at: Date.now(), rows: load() };
    cache = entry;
    entry.rows.catch(() => { if (cache === entry) cache = null; });
  }
  return cache.rows;
}

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const q = (params.get("q") ?? "").trim().slice(0, SEARCH_MAX);
  const lang = params.get("lang") ?? undefined;
  const locale = isLocale(lang) ? lang : DEFAULT_LOCALE;
  if (q.length < SEARCH_MIN) return NextResponse.json({ results: [] });

  const hits = await localizeProducts(locale, searchProducts(await catalogue(), q));
  const results = hits.map((p) => {
    const niche = nicheSlug(p.niche);
    return { id: p.id, title: p.title, niche, priceLabel: p.priceLabel, imageUrl: p.imageUrl, href: localePath(locale, `/${niche}/${p.slug}`) };
  });
  return NextResponse.json({ results }, { headers: { "Cache-Control": "public, max-age=60" } });
}
