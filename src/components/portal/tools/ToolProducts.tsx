import Link from "next/link";
import type { Niche } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { nicheSlug } from "@/lib/site";
import { localePath, type Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { localizeProducts } from "@/lib/i18n/content";
import { ProductImage } from "@/components/portal/ProductImage";

/** Published products linked under a tool. `tabHint` prefers a tab whose slug contains it; falls back to the whole niche. */
export async function ToolProducts({ locale, niche, tabHint, title, intro }: { locale: Locale; niche: Niche; tabHint?: string; title: string; intro: string }) {
  const select = { id: true, niche: true, slug: true, title: true, summary: true, bestFor: true, priceLabel: true, imageUrl: true, specsJson: true, prosJson: true, consJson: true } as const;
  const orderBy = { title: "asc" } as const;
  let rows = tabHint
    ? await prisma.product.findMany({ where: { niche, status: "PUBLISHED", tab: { slug: { contains: tabHint, mode: "insensitive" } } }, orderBy, take: 6, select })
    : [];
  if (rows.length === 0) rows = await prisma.product.findMany({ where: { niche, status: "PUBLISHED" }, orderBy, take: 6, select });
  if (rows.length === 0) return null;
  const products = await localizeProducts(locale, rows);
  const t = getMessages(locale).tools.products;
  return (
    <section aria-labelledby="tool-products" className="mt-14">
      <h2 id="tool-products" className="text-xl font-extrabold tracking-[-0.01em]">{title}</h2>
      <p className="mt-2 max-w-[62ch] text-[15px] text-ink-soft">{intro}</p>
      <ul className="mt-5 grid gap-3 sm:grid-cols-2">
        {products.map((p) => (
          <li key={p.id}>
            <Link
              href={localePath(locale, `/${nicheSlug(p.niche)}/${p.slug}`)}
              className="glow group flex h-full items-center gap-4 rounded-2xl border border-rule bg-surface p-3 no-underline transition-colors hover:border-brand"
            >
              <ProductImage src={p.imageUrl} title={p.title} className="size-20 shrink-0 rounded-xl border border-rule" />
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-ink group-hover:text-brand-deep">{p.title}</span>
                <span className="mt-0.5 line-clamp-2 block text-[14px] text-ink-soft">{p.bestFor}</span>
                {p.priceLabel && <span className="mt-1 block text-[13.5px] font-semibold text-brand-deep tabular-nums">{p.priceLabel}</span>}
                <span className="sr-only">{t.details}</span>
              </span>
              <span aria-hidden className="shrink-0 text-xl text-brand-deep transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none">→</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
