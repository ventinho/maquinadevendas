import { Suspense } from "react";
import { connection } from "next/server";
import { TOOLS } from "@/lib/tools/registry";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { deriveKpis, parsePeriod, periodRanges, timeBuckets, type PeriodKey, type PeriodTotals } from "@/lib/metrics";
import { formatDateTime, formatInt, formatMs, formatPct, formatUsd } from "@/lib/format";
import { TimeBars } from "@/components/admin/TimeBars";
import { NICHE_LABEL, PageHead, SectionHead, Segments, StatusMark, TableSkeleton, row, td, tdNum, th, thNum } from "@/components/admin/ui";

type Range = { gte: Date; lt: Date } | undefined;

const TOOL_PAGES = { contains: "/tools/" };

async function totals(range: Range): Promise<PeriodTotals> {
  const createdAt: Prisma.DateTimeFilter | undefined = range;
  const [visits, orders, ai] = await Promise.all([
    prisma.pageView.count({ where: { createdAt, path: TOOL_PAGES } }),
    prisma.order.groupBy({ by: ["status"], where: { createdAt }, _count: true, _sum: { amountCents: true } }),
    prisma.agentRun.aggregate({ where: { createdAt }, _count: true, _sum: { estimatedCostUsd: true } }),
  ]);
  const paid = orders.find((o) => o.status === "PAID");
  return {
    visits,
    orders: paid?._count ?? 0,
    refunds: orders.find((o) => o.status === "REFUNDED")?._count ?? 0,
    revenue: (paid?._sum.amountCents ?? 0) / 100,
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
  await connection(); // request time: the period ends "now"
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
      <SalesTrends range={ranges?.current} />
      <ToolPerformance range={ranges?.current} periodLabel={columns[0].label.toLowerCase()} />
      <AgentRuns range={ranges?.current} />
    </>
  );
}

type Metric = { label: string; note?: string; value: (t: PeriodTotals) => string };

const METRICS: Metric[] = [
  { label: "Visitas às ferramentas", note: "páginas /tools/…", value: (t) => formatInt(t.visits) },
  { label: "Vendas", note: "pagas, sem reembolso", value: (t) => formatInt(t.orders) },
  { label: "Taxa de conversão", note: "vendas ÷ visitas", value: (t) => formatPct(deriveKpis(t).conversionRate) },
  { label: "Receita", note: "Stripe, antes das taxas", value: (t) => formatUsd(t.revenue) },
  { label: "Valor médio", value: (t) => { const v = deriveKpis(t).aov; return v === null ? "—" : formatUsd(v); } },
  { label: "Reembolsos", value: (t) => formatInt(t.refunds) },
  { label: "Custo de IA", note: "API da Anthropic, estimado", value: (t) => formatUsd(t.aiCost) },
  { label: "Execuções de agentes", value: (t) => formatInt(t.agentRuns) },
  { label: "Líquido após IA", note: "receita − custo de IA", value: (t) => formatUsd(deriveKpis(t).net) },
];

function KpiLedger({ columns }: { columns: { label: string; t: PeriodTotals }[] }) {
  return (
    <div className="scroll-x overflow-x-auto">
      <table className="w-full border-collapse border-y-2 border-brand text-sm sm:min-w-[640px]">
        <caption className="sr-only">Vendas, visitas e custo de IA por período</caption>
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

const C_SINGLE = "var(--color-brand-deep)";

const dayFmt = new Intl.DateTimeFormat("pt-PT", { day: "numeric", month: "short", timeZone: "UTC" });
const fullFmt = new Intl.DateTimeFormat("pt-PT", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const clean = (s: string) => s.replace(/ de /g, " ").replace(/\./g, "");

async function SalesTrends({ range }: { range: Range }) {
  const to = range?.lt ?? new Date();
  let from = range?.gte;
  if (!from) {
    const [c, v] = await Promise.all([
      prisma.pageView.findFirst({ where: { path: TOOL_PAGES }, orderBy: { createdAt: "asc" }, select: { createdAt: true } }),
      prisma.order.findFirst({ orderBy: { createdAt: "asc" }, select: { createdAt: true } }),
    ]);
    // "Sempre" começa no primeiro evento, com pelo menos 7 dias de gráfico.
    from = new Date(Math.min(c?.createdAt.getTime() ?? Infinity, v?.createdAt.getTime() ?? Infinity, to.getTime() - 6 * 86_400_000));
  }
  const { unit, starts } = timeBuckets(from, to);
  const [sales, views] = await Promise.all([
    prisma.$queryRaw<{ b: Date; usd: number }[]>`
      select date_trunc(${unit}, "createdAt") as b, coalesce(sum("amountCents"), 0)::float8 / 100 as usd
      from "Order" where status = 'PAID' and "createdAt" >= ${from} and "createdAt" < ${to} group by 1`,
    prisma.$queryRaw<{ b: Date; n: number }[]>`
      select date_trunc(${unit}, "createdAt") as b, count(*)::int as n
      from "PageView" where path like '%/tools/%' and "createdAt" >= ${from} and "createdAt" < ${to} group by 1`,
  ]);

  const index = new Map(starts.map((d, i) => [d.getTime(), i]));
  const revenue = starts.map(() => 0);
  const visitCounts = starts.map(() => 0);
  for (const r of sales) {
    const i = index.get(new Date(r.b).getTime());
    if (i !== undefined) revenue[i] += r.usd;
  }
  for (const r of views) {
    const i = index.get(new Date(r.b).getTime());
    if (i !== undefined) visitCounts[i] += r.n;
  }

  const buckets = starts.map((d) => ({
    short: clean(dayFmt.format(d)),
    full: unit === "week" ? `Semana de ${clean(fullFmt.format(d))}` : clean(fullFmt.format(d)),
  }));
  const per = unit === "week" ? "semana" : "dia";
  const empty = visitCounts.every((n) => n === 0) && revenue.every((n) => n === 0);

  return (
    <>
      <SectionHead title="Vendas ao longo do tempo" note={`Por ${per}, em UTC.`} />
      {empty ? (
        <p className="max-w-[70ch] text-sm text-ink-soft">
          Ainda sem visitas às ferramentas nem vendas neste período.
        </p>
      ) : (
        <div className="grid gap-x-10 gap-y-8 lg:grid-cols-2">
          <TimeBars
            title={`Receita por ${per}`}
            unit="usd"
            buckets={buckets}
            series={[{ label: "Receita", color: C_SINGLE, values: revenue.map((v) => Math.round(v * 100) / 100) }]}
          />
          <TimeBars title={`Visitas às ferramentas por ${per}`} unit="int" buckets={buckets} series={[{ label: "Visitas", color: C_SINGLE, values: visitCounts }]} />
        </div>
      )}
    </>
  );
}

async function ToolPerformance({ range, periodLabel }: { range: Range; periodLabel: string }) {
  const rows = await Promise.all(
    TOOLS.map(async (t) => {
      const [visits, orders] = await Promise.all([
        prisma.pageView.count({ where: { createdAt: range, path: { endsWith: `/tools/${t.slug}` } } }),
        prisma.order.aggregate({ where: { createdAt: range, tool: t.slug, status: "PAID" }, _count: true, _sum: { amountCents: true } }),
      ]);
      return { slug: t.slug, name: t.name, visits, orders: orders._count, revenue: (orders._sum.amountCents ?? 0) / 100 };
    }),
  );
  return (
    <>
      <SectionHead title="Ferramentas" note={`${periodLabel[0].toUpperCase()}${periodLabel.slice(1)}. Receita sem reembolsos.`} />
      <div className="scroll-x overflow-x-auto">
        <table className="w-full min-w-[560px] border-collapse text-sm">
          <thead className="border-b border-rule bg-band">
            <tr>
              <th scope="col" className={th}>Ferramenta</th>
              <th scope="col" className={thNum}>Visitas</th>
              <th scope="col" className={thNum}>Vendas</th>
              <th scope="col" className={thNum}>Taxa conv.</th>
              <th scope="col" className={thNum}>Receita</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.slug} className={row}>
                <td className={`${td} font-semibold`}>
                  <a href={`/tools/${r.slug}`} target="_blank" rel="noopener" className="no-underline hover:underline">{r.name}</a>
                </td>
                <td className={tdNum}>{formatInt(r.visits)}</td>
                <td className={tdNum}>{formatInt(r.orders)}</td>
                <td className={tdNum}>{formatPct(r.visits > 0 ? r.orders / r.visits : null)}</td>
                <td className={`${tdNum} font-semibold`}>{formatUsd(r.revenue)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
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
          Sem execuções de agentes neste período. Pode correr um agente na página Atividade.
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
