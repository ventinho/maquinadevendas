import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { NICHES, SITE_URL, nicheSlug, type NicheSlug } from "@/lib/site";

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

  return [
    { url: SITE_URL, lastModified: latest, changeFrequency: "daily", priority: 1 },
    ...(Object.keys(NICHES) as NicheSlug[]).map((slug) => ({ url: `${SITE_URL}/${slug}`, lastModified: latest, changeFrequency: "daily" as const, priority: 0.9 })),
    ...tabs.map((t) => ({ url: `${SITE_URL}/${nicheSlug(t.niche)}?tab=${t.slug}`, lastModified: t.products[0]?.updatedAt, changeFrequency: "weekly" as const, priority: 0.8 })),
    ...products.map((p) => ({ url: `${SITE_URL}/${nicheSlug(p.niche)}/${p.slug}`, lastModified: p.updatedAt, changeFrequency: "weekly" as const, priority: 0.7 })),
    { url: `${SITE_URL}/terms`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${SITE_URL}/cookie-policy`, changeFrequency: "yearly", priority: 0.2 },
  ];
}
