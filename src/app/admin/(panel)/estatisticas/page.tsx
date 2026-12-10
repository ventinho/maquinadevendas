import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { parsePeriod, periodRanges, timeBuckets, type PeriodKey } from "@/lib/metrics";
import { formatInt, formatPct, formatUsd } from "@/lib/format";
import { LOCALE_INFO, isLocale } from "@/lib/i18n/config";
import { TimeBars } from "@/components/admin/TimeBars";
import { NICHE_LABEL, PageHead, SectionHead, Segments, TableSkeleton, row, td, tdNum, th, thNum } from "@/components/admin/ui";

type Range = { gte: Date; lt: Date } | undefined;

const LABELS: Record<PeriodKey, string> = { "7": "7 dias", "30": "30 dias", "90": "90 dias", all: "Sempre" };
const DEVICE: Record<string, string> = { mobile: "Telemóvel", tablet: "Tablet", desktop: "Computador" };
const ratio = (a: number, b: number) => (b > 0 ? a / b : null);

export default function Stats({ searchParams }: PageProps<"/admin/estatisticas">) {
  return (
    <Suspense
      fallback={
        <>
          <PageHead title="Estatísticas" />
          <TableSkeleton rows={10} />
        </>
      }
    >
      <Body searchParams={searchParams} />
    </Suspense>
  );
}

async function totals(range: Range) {
  const createdAt = range;
  const [views, productViews, visitors, clicks, conv] = await Promise.all([
    prisma.pageView.count({ where: { createdAt } }),
    prisma.pageView.count({ where: { createdAt, productId: { not: null } } }),
    // visitor already contains the day: distinct values = daily unique visitors added up.
    prisma.pageView.findMany({ where: { createdAt }, distinct: ["visitor"], select: { visitor: true } }).then((r) => r.length),
    prisma.clickEvent.count({ where: { createdAt } }),
    prisma.conversionWebhook.groupBy({ by: ["status"], where: { createdAt }, _count: true, _sum: { commissionUsd: true } }),
  ]);
  const confirmed = conv.find((c) => c.status === "confirmed");
  return {
    views,
    visitors,
    productViews,
    clicks,
    conversions: conv.reduce((n, c) => n + c._count, 0),
    revenue: confirmed?._sum.commissionUsd ?? 0,
  };
}
type Totals = Awaited<ReturnType<typeof totals>>;

const METRICS: { label: string; note?: string; value: (t: Totals) => string }[] = [
  { label: "Visitas", note: "páginas vistas", value: (t) => formatInt(t.views) },
  { label: "Visitantes", note: "únicos por dia, somados", value: (t) => formatInt(t.visitors) },
  { label: "Páginas por visitante", value: (t) => { const r = ratio(t.views, t.visitors); return r === null ? "—" : r.toFixed(1).replace(".", ","); } },
  { label: "Páginas de produto vistas", value: (t) => formatInt(t.productViews) },
  { label: "Cliques nos produtos", note: "saídas para o vendedor", value: (t) => formatInt(t.clicks) },
  { label: "Taxa de clique", note: "cliques ÷ páginas de produto vistas", value: (t) => formatPct(ratio(t.clicks, t.productViews)) },
  { label: "Vendas", note: "confirmadas e pendentes", value: (t) => formatInt(t.conversions) },
  { label: "Taxa de conversão", note: "vendas ÷ cliques", value: (t) => formatPct(ratio(t.conversions, t.clicks)) },
  { label: "Receita confirmada", value: (t) => formatUsd(t.revenue) },
  { label: "Receita por visitante", value: (t) => { const r = ratio(t.revenue, t.visitors); return r === null ? "—" : formatUsd(r); } },
];

async function Body({ searchParams }: { searchParams: PageProps<"/admin/estatisticas">["searchParams"] }) {
  const period = parsePeriod((await searchParams).days);
  await connection();
  const ranges = periodRanges(period, new Date());
  const [current, previous] = await Promise.all([totals(ranges?.current), ranges ? totals(ranges.previous) : null]);
  const columns = [{ label: ranges ? `Últimos ${LABELS[period]}` : "Sempre", t: current }, ...(previous ? [{ label: `${LABELS[period]} anteriores`, t: previous }] : [])];

  return (
    <>
      <PageHead title="Estatísticas">
        <Segments
          label="Período"
          items={(Object.keys(LABELS) as PeriodKey[]).map((k) => ({ href: `/admin/estatisticas?days=${k}`, label: LABELS[k], current: k === period }))}
        />
      </PageHead>
      <p className="mb-6 max-w-[70ch] text-sm text-ink-soft">
        Contagem própria, sem cookies e sem guardar IPs; robôs e pré-visualizações de links não contam. As visitas começaram a ser contadas a 10 de dezembro de 2026.
      </p>

      <div className="scroll-x overflow-x-auto">
        <table className="w-full border-collapse border-y-2 border-brand text-sm sm:min-w-[560px]">
          <caption className="sr-only">Visitas, cliques e vendas por período</caption>
          <thead className="border-b border-rule bg-band">
            <tr>
              <th scope="col" className={th}>Indicador</th>
              {columns.map((c, i) => (
                <th key={c.label} scope="col" className={`${thNum} ${i === 0 ? "bg-band" : "hidden sm:table-cell"}`}>{c.label}</th>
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
                  <td key={c.label} className={`${tdNum} ${i === 0 ? "bg-band text-[15px] font-bold" : "hidden text-ink-soft sm:table-cell"}`}>{m.value(c.t)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Trends range={ranges?.current} />
      <Products range={ranges?.current} />
      <div className="grid gap-x-10 lg:grid-cols-2">
        <Breakdown range={ranges?.current} title="Origem das visitas" by="referrerHost" label={(v) => v ?? "Direto ou sem origem"} />
        <Breakdown range={ranges?.current} title="Páginas mais vistas" by="path" label={(v) => v ?? "—"} />
        <Breakdown range={ranges?.current} title="Língua" by="locale" label={(v) => (v && isLocale(v) ? LOCALE_INFO[v].name : (v ?? "—"))} />
        <Breakdown range={ranges?.current} title="Dispositivo" by="device" label={(v) => DEVICE[v ?? ""] ?? v ?? "—"} />
        <Breakdown range={ranges?.current} title="Nicho" by="niche" label={(v) => (v ? NICHE_LABEL[v as keyof typeof NICHE_LABEL] : "Página inicial e outras")} />
      </div>
    </>
  );
}

const dayFmt = new Intl.DateTimeFormat("pt-PT", { day: "numeric", month: "short", timeZone: "UTC" });
const fullFmt = new Intl.DateTimeFormat("pt-PT", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const clean = (s: string) => s.replace(/ de /g, " ").replace(/\./g, "");

async function Trends({ range }: { range: Range }) {
  const to = range?.lt ?? new Date();
  let from = range?.gte;
  if (!from) {
    const first = await prisma.pageView.findFirst({ orderBy: { createdAt: "asc" }, select: { createdAt: true } });
    from = new Date(Math.min(first?.createdAt.getTime() ?? Infinity, to.getTime() - 6 * 86_400_000));
  }
  const { unit, starts } = timeBuckets(from, to);
  const [views, clicks] = await Promise.all([
    prisma.$queryRaw<{ b: Date; n: number; u: number }[]>`
      select date_trunc(${unit}, "createdAt") as b, count(*)::int as n, count(distinct visitor)::int as u
      from "PageView" where "createdAt" >= ${from} and "createdAt" < ${to} group by 1`,
    prisma.$queryRaw<{ b: Date; n: number }[]>`
      select date_trunc(${unit}, "createdAt") as b, count(*)::int as n
      from "ClickEvent" where "createdAt" >= ${from} and "createdAt" < ${to} group by 1`,
  ]);
  const index = new Map(starts.map((d, i) => [d.getTime(), i]));
  const v = starts.map(() => 0);
  const u = starts.map(() => 0);
  const c = starts.map(() => 0);
  for (const r of views) {
    const i = index.get(new Date(r.b).getTime());
    if (i !== undefined) { v[i] += r.n; u[i] += r.u; }
  }
  for (const r of clicks) {
    const i = index.get(new Date(r.b).getTime());
    if (i !== undefined) c[i] += r.n;
  }
  const buckets = starts.map((d) => ({ short: clean(dayFmt.format(d)), full: unit === "week" ? `Semana de ${clean(fullFmt.format(d))}` : clean(fullFmt.format(d)) }));
  const per = unit === "week" ? "semana" : "dia";
  if (v.every((n) => n === 0) && c.every((n) => n === 0)) {
    return (
      <>
        <SectionHead title="Ao longo do tempo" />
        <p className="max-w-[70ch] text-sm text-ink-soft">Ainda sem visitas registadas neste período.</p>
      </>
    );
  }
  return (
    <>
      <SectionHead title="Ao longo do tempo" note={`Por ${per}, em UTC.`} />
      <div className="grid gap-x-10 gap-y-8 lg:grid-cols-2">
        <TimeBars title={`Visitantes por ${per}`} unit="int" buckets={buckets} series={[{ label: "Visitantes", color: "var(--color-brand-deep)", values: u }]} />
        <TimeBars title={`Cliques nos produtos por ${per}`} unit="int" buckets={buckets} series={[{ label: "Cliques", color: "var(--color-brand-deep)", values: c }]} />
      </div>
    </>
  );
}

async function Products({ range }: { range: Range }) {
  const [views, clicks] = await Promise.all([
    prisma.pageView.groupBy({ by: ["productId"], where: { createdAt: range, productId: { not: null } }, _count: true }),
    prisma.clickEvent.groupBy({ by: ["productId"], where: { createdAt: range }, _count: true }),
  ]);
  const stats = new Map<string, { views: number; clicks: number }>();
  const get = (id: string) => stats.get(id) ?? stats.set(id, { views: 0, clicks: 0 }).get(id)!;
  for (const r of views) get(r.productId!).views = r._count;
  for (const r of clicks) get(r.productId).clicks = r._count;
  const products = await prisma.product.findMany({ where: { id: { in: [...stats.keys()] } }, select: { id: true, title: true, niche: true } });
  const rows = products.map((p) => ({ ...p, ...stats.get(p.id)! })).sort((a, b) => b.views - a.views || b.clicks - a.clicks);
  return (
    <>
      <SectionHead title="Produtos" note="Visitas à página do produto e cliques para o vendedor." />
      {rows.length === 0 ? (
        <p className="max-w-[70ch] text-sm text-ink-soft">Ainda sem visitas nem cliques em produtos neste período.</p>
      ) : (
        <div className="scroll-x overflow-x-auto">
          <table className="w-full border-collapse text-sm sm:min-w-[560px]">
            <thead className="border-b border-rule bg-band">
              <tr>
                <th scope="col" className={th}>Produto</th>
                <th scope="col" className={`${th} hidden sm:table-cell`}>Nicho</th>
                <th scope="col" className={thNum}>Visitas</th>
                <th scope="col" className={thNum}>Cliques</th>
                <th scope="col" className={thNum}>Taxa de clique</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className={row}>
                  <td className={td}>
                    <Link href={`/admin/products/${r.id}`} className="no-underline hover:underline">{r.title}</Link>
                  </td>
                  <td className={`${td} hidden text-ink-soft sm:table-cell`}>{NICHE_LABEL[r.niche]}</td>
                  <td className={tdNum}>{formatInt(r.views)}</td>
                  <td className={tdNum}>{formatInt(r.clicks)}</td>
                  <td className={tdNum}>{formatPct(ratio(r.clicks, r.views))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

type By = "referrerHost" | "path" | "locale" | "device" | "niche";

async function Breakdown({ range, title, by, label }: { range: Range; title: string; by: By; label: (v: string | null) => string }) {
  const groups = await prisma.pageView.groupBy({ by: [by], where: { createdAt: range }, _count: { _all: true }, orderBy: { _count: { id: "desc" } }, take: 12 });
  const total = groups.reduce((n, g) => n + g._count._all, 0);
  return (
    <section>
      <SectionHead title={title} />
      {total === 0 ? (
        <p className="text-sm text-ink-soft">Sem dados neste período.</p>
      ) : (
        <table className="w-full border-collapse text-sm">
          <thead className="border-b border-rule bg-band">
            <tr>
              <th scope="col" className={th}>{title}</th>
              <th scope="col" className={thNum}>Visitas</th>
              <th scope="col" className={thNum}>%</th>
            </tr>
          </thead>
          <tbody>
            {groups.map((g) => {
              const v = (g as Record<By, string | null>)[by];
              return (
                <tr key={v ?? "null"} className={row}>
                  <td className={`${td} max-w-[22rem] truncate`} title={label(v)}>{label(v)}</td>
                  <td className={tdNum}>{formatInt(g._count._all)}</td>
                  <td className={tdNum}>{formatPct(g._count._all / total)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </section>
  );
}
