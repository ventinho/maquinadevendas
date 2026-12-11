import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-session";
import { formatDateTime, formatUsd } from "@/lib/format";
import { ReportSchema } from "@/lib/spy-report";
import { PageHead, TableSkeleton, row, td, th } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Espião" };

const KIND = { site: "Site", instagram: "Instagram", youtube: "YouTube", tiktok: "TikTok", outro: "Outro" } as const;
const DEMAND = { alta: "bg-brand text-white", média: "bg-brand-soft text-brand-darker", baixa: "border border-rule text-ink-soft" } as const;

export default function SpyPage() {
  return (
    <>
      <PageHead title="Espião" />
      <p className="-mt-3 mb-8 max-w-[70ch] text-sm text-ink-soft">
        Relatórios do agente espião, do mais recente para o mais antigo. De 8 em 8 horas pesquisa na web sites e perfis públicos (Instagram incluído) que vendem produtos
        de afiliados, de que redes vêm esses produtos e que nichos estão a vender. Os links abrem o site original; o conteúdo vem da web e não foi verificado à mão.
      </p>
      <Suspense fallback={<TableSkeleton rows={8} />}>
        <Reports />
      </Suspense>
    </>
  );
}

async function Reports() {
  await connection();
  await requireAdmin();
  const reports = await prisma.spyReport.findMany({ orderBy: { createdAt: "desc" }, take: 120 });
  if (!reports.length)
    return <p className="text-sm text-ink-soft">Ainda não há relatórios. O agente espião corre de 8 em 8 horas; pode correr já em Atividade, no cartão “Espião de mercado”.</p>;

  return (
    <ul className="flex flex-col gap-3">
      {reports.map((r, i) => {
        const parsed = ReportSchema.safeParse(r.data);
        return (
          <li key={r.id} className="rounded-2xl border border-rule bg-surface">
            <details className="group" open={i === 0}>
              <summary className="flex cursor-pointer list-none flex-wrap items-baseline gap-x-4 gap-y-1 p-4 [&::-webkit-details-marker]:hidden">
                <span className="text-[13px] text-ink-soft tabular-nums">{formatDateTime(r.createdAt)}</span>
                <span className="font-bold">{r.title}</span>
                <span className="text-[13px] text-ink-soft tabular-nums">
                  {r.searches} pesquisas · {formatUsd(r.costUsd)}
                </span>
                <span className="ml-auto text-[13px] font-semibold text-brand-deep group-open:hidden">Abrir</span>
              </summary>
              <div className="flex flex-col gap-6 border-t border-rule p-4">
                <p className="max-w-[75ch] text-sm">{r.summary}</p>
                {parsed.success ? <Body data={parsed.data} /> : <p className="text-sm text-ink-soft">O detalhe deste relatório não pode ser mostrado.</p>}
                <p className="text-[12px] text-ink-soft">Tema: {r.focus}</p>
              </div>
            </details>
          </li>
        );
      })}
    </ul>
  );
}

function Body({ data }: { data: (typeof ReportSchema)["_output"] }) {
  return (
    <>
      {data.niches.length > 0 && (
        <section>
          <h3 className="mb-2 text-[13px] font-bold tracking-[0.04em] uppercase">Nichos</h3>
          <div className="overflow-x-auto rounded-xl border border-rule">
            <table className="w-full min-w-[640px] text-sm">
              <thead className="bg-paper">
                <tr>
                  <th className={th}>Nicho</th>
                  <th className={th}>Procura</th>
                  <th className={th}>Porquê</th>
                  <th className={th}>Redes</th>
                </tr>
              </thead>
              <tbody>
                {data.niches.map((n) => (
                  <tr key={n.name} className={row}>
                    <td className={`${td} font-semibold`}>{n.name}</td>
                    <td className={td}>
                      <span className={`rounded-full px-2 py-px text-[11px] font-bold uppercase ${DEMAND[n.demand]}`}>{n.demand}</span>
                    </td>
                    <td className={td}>{n.why}</td>
                    <td className={`${td} text-ink-soft`}>{n.networks.join(", ")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {data.sources.length > 0 && (
        <section>
          <h3 className="mb-2 text-[13px] font-bold tracking-[0.04em] uppercase">Sites e perfis encontrados</h3>
          <ul className="grid gap-3 md:grid-cols-2">
            {data.sources.map((s) => (
              <li key={s.url} className="rounded-xl border border-rule p-3 text-sm">
                <div className="flex flex-wrap items-baseline gap-x-2">
                  <a href={s.url} target="_blank" rel="noopener noreferrer nofollow" className="font-semibold break-all text-brand-deep">
                    {s.name}
                  </a>
                  <span className="text-[12px] text-ink-soft">
                    {KIND[s.kind]} · {s.niche}
                  </span>
                </div>
                {s.networks.length > 0 && <p className="mt-1 text-[13px]">Redes: {s.networks.join(", ")}</p>}
                {s.products.length > 0 && <p className="mt-1 text-[13px]">Produtos: {s.products.join("; ")}</p>}
                <p className="mt-1 text-[13px] text-ink-soft">{s.note}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {data.opportunities.length > 0 && (
        <section>
          <h3 className="mb-2 text-[13px] font-bold tracking-[0.04em] uppercase">Oportunidades para o site</h3>
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {data.opportunities.map((o) => (
              <li key={o}>{o}</li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
