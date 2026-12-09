import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { toComparable } from "@/lib/catalog";
import { specsToText } from "@/lib/product-input";
import { affiliateUrlFor } from "@/lib/outbound";
import { TRANSLATED_LOCALES } from "@/lib/i18n/config";
import { formatDateTime, formatInt, formatUsd } from "@/lib/format";
import { ProductForm } from "@/components/admin/ProductForm";
import { PageHead, StatusMark, TableSkeleton } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Editar produto" };

export default function EditProduct({ params }: PageProps<"/admin/products/[id]">) {
  return (
    <Suspense fallback={<><PageHead title="Editar produto" /><TableSkeleton /></>}>
      <Editor params={params} />
    </Suspense>
  );
}

async function Editor({ params }: { params: PageProps<"/admin/products/[id]">["params"] }) {
  const { id } = await params;
  const [p, tabs] = await Promise.all([
    prisma.product.findUnique({ where: { id } }),
    prisma.categoryTab.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }], select: { id: true, name: true, niche: true } }),
  ]);
  if (!p) notFound();
  const c = toComparable(p);

  return (
    <>
      <PageHead title={p.title}>
        <p className="flex items-center gap-3 text-[13px] text-ink-soft">
          <StatusMark status={p.status} />
          {formatInt(p.clicksCount)} cliques · {formatInt(p.conversionsCount)} conv. · {formatUsd(p.revenueUsd)}
          {p.publishedAt && <span>· publicado pela primeira vez a {formatDateTime(p.publishedAt)}</span>}
        </p>
      </PageHead>
      <ProductForm
        id={p.id}
        tabs={tabs}
        initial={{
          niche: p.niche, tabId: p.tabId, status: p.status, title: p.title, slug: p.slug, summary: p.summary, bestFor: p.bestFor, imageUrl: p.imageUrl ?? "", priceLabel: p.priceLabel ?? "",
          specs: specsToText(c.specOrder.map((label) => ({ label, value: c.specs[label] }))),
          pros: c.pros.join("\n"), cons: c.cons.join("\n"),
          affiliateUrl: p.affiliateUrl, network: p.network, payoutMethod: p.payoutMethod, commissionRate: String(p.commissionRate),
          utmSource: p.utmSource, utmMedium: p.utmMedium, utmCampaign: p.utmCampaign,
          ...Object.fromEntries(TRANSLATED_LOCALES.map((l) => [`affiliateUrl_${l}`, affiliateUrlFor({ affiliateUrl: "", affiliateUrls: p.affiliateUrls }, l)])),
        }}
      />
    </>
  );
}
