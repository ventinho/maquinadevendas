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

const LABELS: Record<PeriodKey, string> = { "7": "7 dias", "30": "30 dias", "90": "90 dias", all: "Sempre" };

export default function Overview({ searchParams }: PageProps<"/admin">) {
  return (
    <Suspense
      fallback={
        <>
          <PageHead title="Resumo" />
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
    { label: ranges ? `Últimos ${LABELS[period]}` : "Sempre", t: current },
    ...(previous ? [{ label: `${LABELS[period]} anteriores`, t: previous }] : []),
    ...(allTime ? [{ label: "Desde o início", t: allTime }] : []),
  ];

  return (
    <>
      <PageHead title="Resumo">
        <Segments
          label="Período"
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
  { label: "Cliques de saída", value: (t) => formatInt(t.clicks) },
  { label: "Conversões", note: "confirmadas e pendentes", value: (t) => formatInt(t.conversions) },
  { label: "Taxa de conversão", note: "conversões ÷ cliques", value: (t) => formatPct(deriveKpis(t).conversionRate) },
  { label: "Receita confirmada", value: (t) => formatUsd(t.revenueConfirmed) },
  { label: "Receita pendente", note: "ainda não aprovada pela rede", value: (t) => formatUsd(t.revenuePending) },
  { label: "EPC", note: "receita confirmada ÷ cliques", value: (t) => { const e = deriveKpis(t).epc; return e === null ? "—" : formatUsd(e); } },
  { label: "Custo de IA", note: "API da Anthropic, estimado", value: (t) => formatUsd(t.aiCost) },
  { label: "Execuções de agentes", value: (t) => formatInt(t.agentRuns) },
  { label: "Peso do custo de IA", note: "custo de IA ÷ receita confirmada", value: (t) => formatPct(deriveKpis(t).aiCostShare) },
  { label: "Líquido após IA", note: "receita confirmada − custo de IA", value: (t) => formatUsd(deriveKpis(t).net) },
];

function KpiLedger({ columns }: { columns: { label: string; t: PeriodTotals }[] }) {
  return (
    <div className="scroll-x overflow-x-auto">
      <table className="w-full border-collapse border-y-2 border-brand text-sm sm:min-w-[640px]">
        <caption className="sr-only">Vendas, afiliados e custo de IA por período</caption>
        <thead className="border-b border-rule bg-band">
          <tr>
            <th scope="col" className={th}>
              Indicador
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
      <SectionHead title="Produtos por receita" note={`Os 20 com mais atividade, ${periodLabel}. Receita e EPC contam só comissões confirmadas.`} />
      {rows.length === 0 ? (
        <p className="text-sm text-ink-soft">Sem cliques nem conversões neste período.</p>
      ) : (
        <div className="scroll-x overflow-x-auto">
          <table className="w-full min-w-[860px] border-collapse text-sm">
            <thead className="border-b border-rule bg-band">
              <tr>
                <th scope="col" className={th}>Produto</th>
                <th scope="col" className={th}>Secção · Tab</th>
                <th scope="col" className={th}>Rede</th>
                <th scope="col" className={th}>Estado</th>
                <th scope="col" className={thNum}>Cliques</th>
                <th scope="col" className={thNum}>Conv.</th>
                <th scope="col" className={thNum}>Taxa conv.</th>
                <th scope="col" className={thNum}>Receita</th>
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
      <SectionHead title="Trabalho e custo dos agentes" note="Cada chamada à API da Anthropic fica registada como uma execução." />
      {runs.length === 0 ? (
        <p className="max-w-[70ch] text-sm text-ink-soft">
          Sem execuções de agentes neste período. Pode disparar agentes na página Agentes.
        </p>
      ) : (
        <>
          <div className="scroll-x mb-6 overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-sm">
              <caption className="sr-only">Custo por agente</caption>
              <thead className="border-b border-rule bg-band">
                <tr>
                  <th scope="col" className={th}>Agente</th>
                  <th scope="col" className={thNum}>Execuções</th>
                  <th scope="col" className={thNum}>Tokens entrada</th>
                  <th scope="col" className={thNum}>Tokens saída</th>
                  <th scope="col" className={thNum}>Custo</th>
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
              <caption className="mb-2 text-left text-[13px] text-ink-soft">Últimas {runs.length} execuções, mais recentes primeiro</caption>
              <thead className="border-b border-rule bg-band">
                <tr>
                  <th scope="col" className={th}>Data</th>
                  <th scope="col" className={th}>Agente · Ação</th>
                  <th scope="col" className={th}>Secção</th>
                  <th scope="col" className={th}>Modelo</th>
                  <th scope="col" className={thNum}>Entrada</th>
                  <th scope="col" className={thNum}>Saída</th>
                  <th scope="col" className={thNum}>Custo</th>
                  <th scope="col" className={thNum}>Duração</th>
                  <th scope="col" className={th}>Estado</th>
                  <th scope="col" className={th}>Resumo</th>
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
