import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-session";
import { formatDateTime, formatInt, formatUsd } from "@/lib/format";
import { toolBySlug } from "@/lib/tools/registry";
import { PageHead, TableSkeleton, row, td, tdNum, th, thNum } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Vendas" };

export default function SalesPage() {
  return (
    <>
      <PageHead title="Vendas" />
      <p className="-mt-3 mb-8 max-w-[75ch] text-sm text-ink-soft">
        Compras pagas no Stripe (recebidas pelo webhook). Um reembolso feito no Stripe marca a venda como reembolsada e desliga a licença
        na próxima verificação do browser do cliente.
      </p>
      <Suspense fallback={<TableSkeleton rows={10} />}>
        <Orders />
      </Suspense>
    </>
  );
}

async function Orders() {
  await connection();
  await requireAdmin();
  const orders = await prisma.order.findMany({ orderBy: { createdAt: "desc" }, take: 300 });
  if (!orders.length) return <p className="text-sm text-ink-soft">Ainda não há vendas.</p>;
  const paid = orders.filter((o) => o.status === "PAID");
  return (
    <>
      <p className="mb-4 text-sm tabular-nums">
        {formatInt(paid.length)} pagas · {formatInt(orders.length - paid.length)} reembolsadas · {formatUsd(paid.reduce((n, o) => n + o.amountCents, 0) / 100)} (USD, antes das taxas)
      </p>
      <div className="scroll-x overflow-x-auto">
        <table className="w-full min-w-[760px] border-collapse text-sm">
          <thead className="border-b border-rule bg-band">
            <tr>
              <th scope="col" className={th}>Data</th>
              <th scope="col" className={th}>Ferramenta</th>
              <th scope="col" className={th}>Email</th>
              <th scope="col" className={th}>Língua</th>
              <th scope="col" className={thNum}>Valor</th>
              <th scope="col" className={th}>Estado</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id} className={row}>
                <td className={`${td} whitespace-nowrap text-ink-soft tabular-nums`}>{formatDateTime(o.createdAt)}</td>
                <td className={`${td} font-semibold`}>{toolBySlug(o.tool)?.name ?? o.tool}</td>
                <td className={`${td} break-all`}>{o.email}</td>
                <td className={td}>{o.locale}</td>
                <td className={tdNum}>
                  {(o.amountCents / 100).toFixed(2)} {o.currency.toUpperCase()}
                </td>
                <td className={td}>{o.status === "PAID" ? "paga" : <span className="font-semibold text-alert">reembolsada</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
