import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { formatDateTime, formatUsd } from "@/lib/format";
import { AgentTrigger } from "@/components/admin/AgentTrigger";
import { NICHE_LABEL, PageHead, SectionHead, StatusMark, TableSkeleton, row, td, tdNum, th, thNum } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Agentes" };

export default function AgentsPage() {
  return (
    <>
      <PageHead title="Agentes" />
      <p className="-mt-3 mb-8 max-w-[70ch] text-sm text-ink-soft">
        O agente de estruturação guarda o produto como rascunho, ou publica-o logo na página inicial se marcar “Publicar
        logo no site”. A reescrita nunca mexe em produtos publicados. Cada execução fica registada com os tokens e o custo.
      </p>
      <Suspense fallback={<TableSkeleton rows={10} />}>
        <Agents />
      </Suspense>
    </>
  );
}

async function Agents() {
  await connection();
  const [drafts, products, runs] = await Promise.all([
    prisma.product.findMany({
      where: { status: { in: ["DRAFT", "PAUSED"] } },
      orderBy: [{ niche: "asc" }, { title: "asc" }],
      select: { id: true, title: true, status: true, niche: true },
    }),
    prisma.product.findMany({
      orderBy: [{ niche: "asc" }, { title: "asc" }],
      select: { id: true, title: true, status: true, niche: true },
    }),
    prisma.agentRun.findMany({ orderBy: { createdAt: "desc" }, take: 10 }),
  ]);

  return (
    <>
      <AgentTrigger
        apiKeySet={Boolean(process.env.ANTHROPIC_API_KEY)}
        products={products.map((d) => ({ id: d.id, title: d.title, status: d.status, section: NICHE_LABEL[d.niche] }))}
        drafts={drafts.map((d) => ({ id: d.id, title: d.title, status: d.status, section: NICHE_LABEL[d.niche] }))}
      />
      <SectionHead title="Últimas execuções" note={<Link href="/admin" className="underline">Custos por período no Resumo</Link>} />
      {runs.length === 0 ? (
        <p className="text-sm text-ink-soft">Ainda não há execuções.</p>
      ) : (
        <div className="scroll-x overflow-x-auto">
          <table className="w-full min-w-[860px] border-collapse text-sm">
            <thead className="border-b border-rule bg-band">
              <tr>
                <th scope="col" className={th}>Data</th>
                <th scope="col" className={th}>Agente</th>
                <th scope="col" className={th}>Modelo</th>
                <th scope="col" className={thNum}>Custo</th>
                <th scope="col" className={th}>Estado</th>
                <th scope="col" className={th}>Resumo</th>
              </tr>
            </thead>
            <tbody>
              {runs.map((r) => (
                <tr key={r.id} className={row}>
                  <td className={`${td} whitespace-nowrap text-ink-soft`}>{formatDateTime(r.createdAt)}</td>
                  <td className={`${td} font-semibold`}>{r.agentName}</td>
                  <td className={`${td} whitespace-nowrap`}>{r.modelUsed}</td>
                  <td className={tdNum}>{formatUsd(r.estimatedCostUsd)}</td>
                  <td className={td}><StatusMark status={r.status} /></td>
                  <td className={`${td} max-w-[56ch]`}>
                    {r.productId ? (
                      <Link href={`/admin/products/${r.productId}`} className="hover:underline no-underline">{r.logSummary}</Link>
                    ) : (
                      r.logSummary
                    )}
                    {r.errorMessage && <span className="mt-1 block text-xs font-semibold">{r.errorMessage}</span>}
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
