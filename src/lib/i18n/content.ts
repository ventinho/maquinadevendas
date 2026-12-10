import { prisma } from "@/lib/prisma";
import { productSourceHash, tabSourceHash } from "@/lib/translate-core";
import { DEFAULT_LOCALE, type Locale } from "./config";

type EnglishProductText = { id: string; summary: string; bestFor: string; priceLabel: string | null; specsJson: unknown; prosJson: unknown; consJson: unknown; faqJson?: unknown };

/** Swaps in the stored translation when it was made from the current English; stale or missing keeps the English. */
export async function localizeProducts<T extends EnglishProductText>(locale: Locale, products: T[]): Promise<T[]> {
  if (locale === DEFAULT_LOCALE || products.length === 0) return products;
  const rows = await prisma.productTranslation.findMany({ where: { locale, productId: { in: products.map((p) => p.id) } } });
  const byId = new Map(rows.map((r) => [r.productId, r]));
  return products.map((p) => {
    const t = byId.get(p.id);
    if (!t || t.sourceHash !== productSourceHash(p)) return p;
    return { ...p, summary: t.summary, bestFor: t.bestFor, priceLabel: t.priceLabel, specsJson: t.specsJson, prosJson: t.prosJson, consJson: t.consJson, faqJson: t.faqJson ?? p.faqJson };
  });
}

export async function localizeTabs<T extends { id: string; name: string }>(locale: Locale, tabs: T[]): Promise<T[]> {
  if (locale === DEFAULT_LOCALE || tabs.length === 0) return tabs;
  const rows = await prisma.tabTranslation.findMany({ where: { locale, tabId: { in: tabs.map((t) => t.id) } } });
  const byId = new Map(rows.map((r) => [r.tabId, r]));
  return tabs.map((t) => {
    const r = byId.get(t.id);
    return r && r.sourceHash === tabSourceHash(t.name) ? { ...t, name: r.name } : t;
  });
}
