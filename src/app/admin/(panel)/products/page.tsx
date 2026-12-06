import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import type { Niche, ProductStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { formatDate, formatInt, formatUsd } from "@/lib/format";
import { setProductStatus } from "../../actions";
import { NICHE_LABEL, PageHead, Segments, StatusMark, TableSkeleton, btn, btnMini, row, td, tdNum, th, thNum } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Products" };

const NICHE_FILTER: Record<string, Niche> = { saas: "B2B_SAAS", wellness: "WOMENS_WELLNESS" };
const STATUSES: ProductStatus[] = ["PUBLISHED", "DRAFT", "PAUSED"];

export default function ProductsPage({ searchParams }: PageProps<"/admin/products">) {
  return (
    <>
      <PageHead title="Products">
        <Link href="/admin/products/new" className={btn}>
          New product
        </Link>
      </PageHead>
      <Suspense fallback={<TableSkeleton rows={12} />}>
        <ProductList searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function ProductList({ searchParams }: { searchParams: PageProps<"/admin/products">["searchParams"] }) {
  const sp = await searchParams;
  const nicheKey = typeof sp.niche === "string" && sp.niche in NICHE_FILTER ? sp.niche : undefined;
  const status = STATUSES.find((s) => s === sp.status);
  const href = (n?: string, s?: string) => {
    const q = new URLSearchParams();
    if (n) q.set("niche", n);
    if (s) q.set("status", s);
    return `/admin/products${q.size ? `?${q}` : ""}`;
  };

  const products = await prisma.product.findMany({
    where: { niche: nicheKey ? NICHE_FILTER[nicheKey] : undefined, status },
    orderBy: [{ niche: "asc" }, { tab: { sortOrder: "asc" } }, { title: "asc" }],
    select: {
      id: true, title: true, slug: true, niche: true, status: true, network: true, payoutMethod: true, commissionRate: true,
      clicksCount: true, conversionsCount: true, revenueUsd: true, updatedAt: true, tab: { select: { name: true } },
    },
  });

  return (
    <>
      {sp.saved === "1" && (
        <p role="status" className="mb-5 border-2 border-ink px-3 py-2 text-sm font-semibold">
          Product saved. Published products are live on the site now.
        </p>
      )}
      <div className="mb-4 flex flex-wrap gap-3">
        <Segments
          label="Section"
          items={[
            { href: href(undefined, status), label: "All sections", current: !nicheKey },
            { href: href("saas", status), label: NICHE_LABEL.B2B_SAAS, current: nicheKey === "saas" },
            { href: href("wellness", status), label: NICHE_LABEL.WOMENS_WELLNESS, current: nicheKey === "wellness" },
          ]}
        />
        <Segments
          label="Status"
          items={[
            { href: href(nicheKey), label: "Any status", current: !status },
            ...STATUSES.map((s) => ({ href: href(nicheKey, s), label: s[0] + s.slice(1).toLowerCase(), current: status === s })),
          ]}
        />
      </div>

      {products.length === 0 ? (
        <p className="text-sm text-ink-soft">No products match these filters.</p>
      ) : (
        <div className="scroll-x overflow-x-auto">
          <table className="w-full min-w-[1100px] border-collapse border-t-2 border-ink text-sm">
            <caption className="mb-2 text-left text-[13px] text-ink-soft">
              {formatInt(products.length)} product{products.length === 1 ? "" : "s"}. Lifetime counters.
            </caption>
            <thead className="border-b border-ink">
              <tr>
                <th scope="col" className={th}>Product</th>
                <th scope="col" className={th}>Section · Tab</th>
                <th scope="col" className={th}>Network · Payout</th>
                <th scope="col" className={thNum}>Commission</th>
                <th scope="col" className={thNum}>Clicks</th>
                <th scope="col" className={thNum}>Conv.</th>
                <th scope="col" className={thNum}>Revenue</th>
                <th scope="col" className={th}>Updated</th>
                <th scope="col" className={th}>Status</th>
                <th scope="col" className={th}><span className="sr-only">Change status</span></th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id} className={row}>
                  <td className={td}>
                    <Link href={`/admin/products/${p.id}`} className="font-semibold hover:underline no-underline">
                      {p.title}
                    </Link>
                    <span className="block text-xs text-ink-soft">{p.slug}</span>
                  </td>
                  <td className={`${td} text-ink-soft`}>{NICHE_LABEL[p.niche]} · {p.tab.name}</td>
                  <td className={td}>
                    {p.network}
                    <span className="block text-xs text-ink-soft">{p.payoutMethod === "PAYPAL" ? "PayPal" : p.payoutMethod === "BANK_TRANSFER" ? "Bank transfer" : "Other"}</span>
                  </td>
                  <td className={tdNum}>{p.commissionRate}%</td>
                  <td className={tdNum}>{formatInt(p.clicksCount)}</td>
                  <td className={tdNum}>{formatInt(p.conversionsCount)}</td>
                  <td className={`${tdNum} font-semibold`}>{formatUsd(p.revenueUsd)}</td>
                  <td className={`${td} whitespace-nowrap text-ink-soft`}>{formatDate(p.updatedAt)}</td>
                  <td className={td}><StatusMark status={p.status} /></td>
                  <td className={`${td} whitespace-nowrap`}>
                    <div className="flex gap-1.5">
                      {STATUSES.filter((s) => s !== p.status).map((s) => (
                        <form key={s} action={setProductStatus}>
                          <input type="hidden" name="id" value={p.id} />
                          <input type="hidden" name="status" value={s} />
                          <button type="submit" className={btnMini} aria-label={`${ACTION[s]} ${p.title}`}>
                            {ACTION[s]}
                          </button>
                        </form>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

const ACTION: Record<ProductStatus, string> = { PUBLISHED: "Publish", PAUSED: "Pause", DRAFT: "To draft" };
