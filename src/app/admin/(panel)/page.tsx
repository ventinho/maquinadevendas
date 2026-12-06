import { Suspense } from "react";
import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { deriveKpis, parsePeriod, periodRanges, type PeriodKey, type PeriodTotals } from "@/lib/metrics";
import { formatDateTime, formatInt, formatMs, formatPct, formatUsd } from "@/lib/format";
import { NICHE_LABEL, PageHead, SectionHead, Segments, StatusMark, TableSkeleton, row, td, tdNum, th, thNum } from "@/components/admin/ui";

type Range = { gte: Date; lt: Date } | undefined;

async function totals(range: Range): Promise<PeriodTotals> {
  const createdAt: Prisma.DateTimeFilter | undefined = range;
  const [clicks, conv, ai] = await Promise.all([
    prisma.clickEvent.count({ where: { createdAt } }),
    prisma.conversionWebhook.groupBy({ by: ["status"], where: { createdAt }, _count: true, _sum: { commissionUsd: true } }),
    prisma.agentRun.aggregate({ where: { createdAt }, _count: true, _sum: { estimatedCostUsd: true } }),
  ]);
  const sum = (s: string) => conv.find((c) => c.status === s)?._sum.commissionUsd ?? 0;
  return {
    clicks,
    conversions: conv.reduce((n, c) => n + c._count, 0),
    revenueConfirmed: sum("confirmed"),
    revenuePending: sum("pending"),
    aiCost: ai._sum.estimatedCostUsd ?? 0,
    agentRuns: ai._count,
  };
}

const LABELS: Record<PeriodKey, string> = { "7": "7 days", "30": "30 days", "90": "90 days", all: "All time" };

export default function Overview({ searchParams }: PageProps<"/admin">) {
  return (
    <Suspense
      fallback={
        <>
          <PageHead title="Overview" />
          <TableSkeleton rows={10} />
        </>
      }
    >
      <Dashboard searchParams={searchParams} />
    </Suspense>
  );
}

async function Dashboard({ searchParams }: { searchParams: PageProps<"/admin">["searchParams"] }) {
  const period = parsePeriod((await searchParams).days);
  const ranges = periodRanges(period, new Date());
  const [current, previous, allTime] = await Promise.all([
    totals(ranges?.current),
    ranges ? totals(ranges.previous) : null,
    ranges ? totals(undefined) : null,
  ]);

  const columns: { label: string; t: PeriodTotals }[] = [
    { label: ranges ? `Last ${LABELS[period]}` : "All time", t: current },
    ...(previous ? [{ label: `Previous ${LABELS[period]}`, t: previous }] : []),
    ...(allTime ? [{ label: "All time", t: allTime }] : []),
  ];

  return (
    <>
      <PageHead title="Overview">
        <Segments
          label="Period"
          items={(Object.keys(LABELS) as PeriodKey[]).map((k) => ({ href: `/admin?days=${k}`, label: LABELS[k], current: k === period }))}
        />
      </PageHead>

      <KpiLedger columns={columns} />
      <ProductPerformance range={ranges?.current} periodLabel={columns[0].label.toLowerCase()} />
      <AgentRuns range={ranges?.current} />
    </>
  );
}

type Metric = { label: string; note?: string; value: (t: PeriodTotals) => string };

const METRICS: Metric[] = [
  { label: "Outbound clicks", value: (t) => formatInt(t.clicks) },
  { label: "Conversions", note: "confirmed and pending", value: (t) => formatInt(t.conversions) },
  { label: "Conversion rate", note: "conversions ÷ clicks", value: (t) => formatPct(deriveKpis(t).conversionRate) },
  { label: "Revenue confirmed", value: (t) => formatUsd(t.revenueConfirmed) },
  { label: "Revenue pending", note: "not yet approved by the network", value: (t) => formatUsd(t.revenuePending) },
  { label: "EPC", note: "confirmed revenue ÷ clicks", value: (t) => { const e = deriveKpis(t).epc; return e === null ? "—" : formatUsd(e); } },
  { label: "AI cost", note: "Anthropic API, estimated", value: (t) => formatUsd(t.aiCost) },
  { label: "Agent runs", value: (t) => formatInt(t.agentRuns) },
  { label: "AI cost share", note: "AI cost ÷ confirmed revenue", value: (t) => formatPct(deriveKpis(t).aiCostShare) },
  { label: "Net after AI", note: "confirmed revenue − AI cost", value: (t) => formatUsd(deriveKpis(t).net) },
];

function KpiLedger({ columns }: { columns: { label: string; t: PeriodTotals }[] }) {
  return (
    <div className="scroll-x overflow-x-auto">
      <table className="w-full border-collapse border-y-2 border-ink text-sm sm:min-w-[640px]">
        <caption className="sr-only">Sales, affiliate and AI cost figures by period</caption>
        <thead className="border-b border-ink">
          <tr>
            <th scope="col" className={th}>
              Metric
            </th>
            {columns.map((c, i) => (
              <th key={c.label} scope="col" className={`${thNum} ${i === 0 ? "bg-band" : "hidden sm:table-cell"}`}>
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {METRICS.map((m) => (
            <tr key={m.label} className={row}>
              <th scope="row" className={`${td} text-left font-semibold`}>
                {m.label}
                {m.note && <span className="ml-2 hidden text-xs font-normal text-ink-soft sm:inline">{m.note}</span>}
              </th>
              {columns.map((c, i) => (
                <td key={c.label} className={`${tdNum} ${i === 0 ? "bg-band text-[15px] font-bold" : "hidden text-ink-soft sm:table-cell"}`}>
                  {m.value(c.t)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

async function ProductPerformance({ range, periodLabel }: { range: Range; periodLabel: string }) {
  const [clicks, conv] = await Promise.all([
    prisma.clickEvent.groupBy({ by: ["productId"], where: { createdAt: range }, _count: true }),
    prisma.conversionWebhook.groupBy({
      by: ["productId", "status"],
      where: { createdAt: range, productId: { not: null } },
      _count: true,
      _sum: { commissionUsd: true },
    }),
  ]);
  const stats = new Map<string, { clicks: number; conversions: number; revenue: number }>();
  const get = (id: string) => stats.get(id) ?? stats.set(id, { clicks: 0, conversions: 0, revenue: 0 }).get(id)!;
  for (const c of clicks) get(c.productId).clicks = c._count;
  for (const c of conv) {
    const s = get(c.productId!);
    s.conversions += c._count;
    if (c.status === "confirmed") s.revenue += c._sum.commissionUsd ?? 0;
  }

  const products = await prisma.product.findMany({
    where: { id: { in: [...stats.keys()] } },
    select: { id: true, title: true, niche: true, status: true, network: true, tab: { select: { name: true } } },
  });
  const rows = products
    .map((p) => ({ ...p, ...stats.get(p.id)! }))
    .sort((a, b) => b.revenue - a.revenue || b.clicks - a.clicks)
    .slice(0, 20);

  return (
    <>
      <SectionHead title="Products by revenue" note={`Top 20 with activity, ${periodLabel}. Revenue and EPC count confirmed commissions only.`} />
      {rows.length === 0 ? (
        <p className="text-sm text-ink-soft">No clicks or conversions in this period.</p>
      ) : (
        <div className="scroll-x overflow-x-auto">
          <table className="w-full min-w-[860px] border-collapse text-sm">
            <thead className="border-b border-ink">
              <tr>
                <th scope="col" className={th}>Product</th>
                <th scope="col" className={th}>Section · Tab</th>
                <th scope="col" className={th}>Network</th>
                <th scope="col" className={th}>Status</th>
                <th scope="col" className={thNum}>Clicks</th>
                <th scope="col" className={thNum}>Conv.</th>
                <th scope="col" className={thNum}>Conv. rate</th>
                <th scope="col" className={thNum}>Revenue</th>
                <th scope="col" className={thNum}>EPC</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className={row}>
                  <td className={`${td} font-semibold`}>
                    <Link href={`/admin/products/${r.id}`} className="hover:underline no-underline">
                      {r.title}
                    </Link>
                  </td>
                  <td className={`${td} text-ink-soft`}>{NICHE_LABEL[r.niche]} · {r.tab.name}</td>
                  <td className={td}>{r.network}</td>
                  <td className={td}><StatusMark status={r.status} /></td>
                  <td className={tdNum}>{formatInt(r.clicks)}</td>
                  <td className={tdNum}>{formatInt(r.conversions)}</td>
                  <td className={tdNum}>{formatPct(r.clicks > 0 ? r.conversions / r.clicks : null)}</td>
                  <td className={`${tdNum} font-semibold`}>{formatUsd(r.revenue)}</td>
                  <td className={tdNum}>{r.clicks > 0 ? formatUsd(r.revenue / r.clicks) : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

async function AgentRuns({ range }: { range: Range }) {
  const [runs, byAgent] = await Promise.all([
    prisma.agentRun.findMany({ where: { createdAt: range }, orderBy: { createdAt: "desc" }, take: 25 }),
    prisma.agentRun.groupBy({
      by: ["agentName"],
      where: { createdAt: range },
      _count: true,
      _sum: { estimatedCostUsd: true, inputTokens: true, outputTokens: true },
      orderBy: { _sum: { estimatedCostUsd: "desc" } },
    }),
  ]);

  return (
    <>
      <SectionHead title="Agent work and cost" note="Every Anthropic API call made by the pipelines is logged as a run." />
      {runs.length === 0 ? (
        <p className="max-w-[70ch] text-sm text-ink-soft">
          No agent runs in this period. Runs appear here once the enrichment pipeline (scripts/enrich-catalog.ts) writes to
          the AgentRun table.
        </p>
      ) : (
        <>
          <div className="scroll-x mb-6 overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-sm">
              <caption className="sr-only">Cost by agent</caption>
              <thead className="border-b border-ink">
                <tr>
                  <th scope="col" className={th}>Agent</th>
                  <th scope="col" className={thNum}>Runs</th>
                  <th scope="col" className={thNum}>Tokens in</th>
                  <th scope="col" className={thNum}>Tokens out</th>
                  <th scope="col" className={thNum}>Cost</th>
                </tr>
              </thead>
              <tbody>
                {byAgent.map((a) => (
                  <tr key={a.agentName} className={row}>
                    <th scope="row" className={`${td} text-left font-semibold`}>{a.agentName}</th>
                    <td className={tdNum}>{formatInt(a._count)}</td>
                    <td className={tdNum}>{formatInt(a._sum.inputTokens ?? 0)}</td>
                    <td className={tdNum}>{formatInt(a._sum.outputTokens ?? 0)}</td>
                    <td className={`${tdNum} font-semibold`}>{formatUsd(a._sum.estimatedCostUsd ?? 0)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="scroll-x overflow-x-auto">
            <table className="w-full min-w-[1100px] border-collapse text-sm">
              <caption className="mb-2 text-left text-[13px] text-ink-soft">Latest {runs.length} runs, newest first</caption>
              <thead className="border-b border-ink">
                <tr>
                  <th scope="col" className={th}>Time</th>
                  <th scope="col" className={th}>Agent · Action</th>
                  <th scope="col" className={th}>Section</th>
                  <th scope="col" className={th}>Model</th>
                  <th scope="col" className={thNum}>In</th>
                  <th scope="col" className={thNum}>Out</th>
                  <th scope="col" className={thNum}>Cost</th>
                  <th scope="col" className={thNum}>Time taken</th>
                  <th scope="col" className={th}>Status</th>
                  <th scope="col" className={th}>Summary</th>
                </tr>
              </thead>
              <tbody>
                {runs.map((r) => (
                  <tr key={r.id} className={row}>
                    <td className={`${td} whitespace-nowrap text-ink-soft`}>{formatDateTime(r.createdAt)}</td>
                    <td className={td}>
                      <span className="font-semibold">{r.agentName}</span>
                      <span className="block text-xs text-ink-soft">{r.actionType}</span>
                    </td>
                    <td className={td}>{r.niche ? NICHE_LABEL[r.niche] : "—"}</td>
                    <td className={`${td} whitespace-nowrap`}>{r.modelUsed}</td>
                    <td className={tdNum}>{formatInt(r.inputTokens)}</td>
                    <td className={tdNum}>{formatInt(r.outputTokens)}</td>
                    <td className={tdNum}>{formatUsd(r.estimatedCostUsd)}</td>
                    <td className={tdNum}>{formatMs(r.durationMs)}</td>
                    <td className={td}><StatusMark status={r.status} /></td>
                    <td className={`${td} max-w-[42ch]`}>
                      {r.logSummary}
                      {r.errorMessage && <span className="mt-1 block text-xs font-semibold">{r.errorMessage}</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}
