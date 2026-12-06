import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { formatDateTime, formatUsd } from "@/lib/format";
import { AgentTrigger } from "@/components/admin/AgentTrigger";
import { NICHE_LABEL, PageHead, SectionHead, StatusMark, TableSkeleton, row, td, tdNum, th, thNum } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Agents" };

export default function AgentsPage() {
  return (
    <>
      <PageHead title="Agents" />
      <p className="-mt-3 mb-8 max-w-[70ch] text-sm text-ink-soft">
        Agents never publish. Everything they write lands as a draft or stays unpublished until you review it under Products.
        Each run is logged with its tokens and cost.
      </p>
      <Suspense fallback={<TableSkeleton rows={10} />}>
        <Agents />
      </Suspense>
    </>
  );
}

async function Agents() {
  await connection();
  const [drafts, runs] = await Promise.all([
    prisma.product.findMany({
      where: { status: { in: ["DRAFT", "PAUSED"] } },
      orderBy: [{ niche: "asc" }, { title: "asc" }],
      select: { id: true, title: true, status: true, niche: true },
    }),
    prisma.agentRun.findMany({ orderBy: { createdAt: "desc" }, take: 10 }),
  ]);

  return (
    <>
      <AgentTrigger
        apiKeySet={Boolean(process.env.ANTHROPIC_API_KEY)}
        drafts={drafts.map((d) => ({ id: d.id, title: d.title, status: d.status, section: NICHE_LABEL[d.niche] }))}
      />
      <SectionHead title="Latest runs" note={<Link href="/admin" className="underline">Costs by period on Overview</Link>} />
      {runs.length === 0 ? (
        <p className="text-sm text-ink-soft">No runs yet.</p>
      ) : (
        <div className="scroll-x overflow-x-auto">
          <table className="w-full min-w-[860px] border-collapse text-sm">
            <thead className="border-b border-ink">
              <tr>
                <th scope="col" className={th}>Time</th>
                <th scope="col" className={th}>Agent</th>
                <th scope="col" className={th}>Model</th>
                <th scope="col" className={thNum}>Cost</th>
                <th scope="col" className={th}>Status</th>
                <th scope="col" className={th}>Summary</th>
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
