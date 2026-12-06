import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import type { Niche, ProductStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { formatDate, formatInt, formatUsd } from "@/lib/format";
import { setProductStatus } from "../../actions";
import { NICHE_LABEL, PageHead, Segments, StatusMark, TableSkeleton, btn, btnMini, row, td, tdNum, th, thNum } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Produtos" };

const NICHE_FILTER: Record<string, Niche> = { saas: "B2B_SAAS", wellness: "WOMENS_WELLNESS" };
const STATUSES: ProductStatus[] = ["PUBLISHED", "DRAFT", "PAUSED"];

export default function ProductsPage({ searchParams }: PageProps<"/admin/products">) {
  return (
    <>
      <PageHead title="Produtos">
        <Link href="/admin/products/new" className={btn}>
          Novo produto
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
        <p role="status" className="mb-5 rounded-xl border border-brand bg-brand-soft px-4 py-2.5 text-brand-darker text-sm font-semibold">
          Produto guardado. Os produtos publicados já estão visíveis no site.
        </p>
      )}
      <div className="mb-4 flex flex-wrap gap-3">
        <Segments
          label="Secção"
          items={[
            { href: href(undefined, status), label: "Todas as secções", current: !nicheKey },
            { href: href("saas", status), label: NICHE_LABEL.B2B_SAAS, current: nicheKey === "saas" },
            { href: href("wellness", status), label: NICHE_LABEL.WOMENS_WELLNESS, current: nicheKey === "wellness" },
          ]}
        />
        <Segments
          label="Estado"
          items={[
            { href: href(nicheKey), label: "Qualquer estado", current: !status },
            ...STATUSES.map((s) => ({ href: href(nicheKey, s), label: STATUS_FILTER[s], current: status === s })),
          ]}
        />
      </div>

      {products.length === 0 ? (
        <p className="text-sm text-ink-soft">Nenhum produto corresponde a estes filtros.</p>
      ) : (
        <div className="scroll-x overflow-x-auto">
          <table className="w-full min-w-[1100px] border-collapse border-t-2 border-brand text-sm">
            <caption className="mb-2 text-left text-[13px] text-ink-soft">
              {formatInt(products.length)} produto{products.length === 1 ? "" : "s"}. Contadores desde o início.
            </caption>
            <thead className="border-b border-rule bg-band">
              <tr>
                <th scope="col" className={th}>Produto</th>
                <th scope="col" className={th}>Secção · Tab</th>
                <th scope="col" className={th}>Rede · Pagamento</th>
                <th scope="col" className={thNum}>Comissão</th>
                <th scope="col" className={thNum}>Cliques</th>
                <th scope="col" className={thNum}>Conv.</th>
                <th scope="col" className={thNum}>Receita</th>
                <th scope="col" className={th}>Atualizado</th>
                <th scope="col" className={th}>Estado</th>
                <th scope="col" className={th}><span className="sr-only">Mudar estado</span></th>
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
                    <span className="block text-xs text-ink-soft">{p.payoutMethod === "PAYPAL" ? "PayPal" : p.payoutMethod === "BANK_TRANSFER" ? "Transferência bancária" : "Outro"}</span>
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

const ACTION: Record<ProductStatus, string> = { PUBLISHED: "Publicar", PAUSED: "Pausar", DRAFT: "Para rascunho" };
const STATUS_FILTER: Record<ProductStatus, string> = { PUBLISHED: "Publicados", DRAFT: "Rascunhos", PAUSED: "Pausados" };
