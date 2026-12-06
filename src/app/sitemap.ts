import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { NICHES, SITE_URL, nicheSlug, type NicheSlug } from "@/lib/site";
import { LOCALES, LOCALE_INFO, localePath, type Locale } from "@/lib/i18n/config";

// Built per request: the Docker build has no database, and new products must show up without a rebuild.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const [products, tabs] = await Promise.all([
    prisma.product.findMany({ where: { status: "PUBLISHED" }, select: { niche: true, slug: true, updatedAt: true } }),
    prisma.categoryTab.findMany({
      where: { products: { some: { status: "PUBLISHED" } } },
      select: { niche: true, slug: true, products: { where: { status: "PUBLISHED" }, select: { updatedAt: true }, orderBy: { updatedAt: "desc" }, take: 1 } },
    }),
  ]);
  const latest = products.reduce<Date | undefined>((m, p) => (!m || p.updatedAt > m ? p.updatedAt : m), undefined);

  // One entry per page and locale, each listing all its language versions (hreflang in the sitemap).
  const pages: { path: string; lastModified?: Date; changeFrequency: "daily" | "weekly" | "yearly"; priority: number }[] = [
    { path: "/", lastModified: latest, changeFrequency: "daily", priority: 1 },
    ...(Object.keys(NICHES) as NicheSlug[]).map((slug) => ({ path: `/${slug}`, lastModified: latest, changeFrequency: "daily" as const, priority: 0.9 })),
    ...tabs.map((t) => ({ path: `/${nicheSlug(t.niche)}?tab=${t.slug}`, lastModified: t.products[0]?.updatedAt, changeFrequency: "weekly" as const, priority: 0.8 })),
    ...products.map((p) => ({ path: `/${nicheSlug(p.niche)}/${p.slug}`, lastModified: p.updatedAt, changeFrequency: "weekly" as const, priority: 0.7 })),
    { path: "/terms", changeFrequency: "yearly", priority: 0.2 },
    { path: "/cookie-policy", changeFrequency: "yearly", priority: 0.2 },
  ];
  const abs = (locale: Locale, path: string) => `${SITE_URL}${localePath(locale, path) === "/" ? "" : localePath(locale, path)}`;
  return pages.flatMap(({ path, ...rest }) => {
    const languages = { ...Object.fromEntries(LOCALES.map((l) => [LOCALE_INFO[l].hreflang, abs(l, path)])), "x-default": abs("en", path) };
    return LOCALES.map((l) => ({ url: abs(l, path), ...rest, alternates: { languages } }));
  });
}
