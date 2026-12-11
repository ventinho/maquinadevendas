import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import type { Need } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-session";
import { formatDateTime } from "@/lib/format";
import { NICHE_LABEL, PageHead, SectionHead, TableSkeleton } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Ideias" };

export default function IdeasPage() {
  return (
    <>
      <PageHead title="Ideias" />
      <p className="-mt-3 mb-8 max-w-[70ch] text-sm text-ink-soft">
        Problemas pequenos que empresas e pessoas descrevem na web e que uma ferramenta simples no browser resolveria. O agente das necessidades procura-os de 12 em 12 horas
        e um segundo agente pontua cada um de 1 a 5 em dor, vontade de pagar e facilidade. Só ficam aprovadas as ideias que funcionam sem servidor nem contas, cumprem as regras
        do site e somam 11 ou mais.
      </p>
      <Suspense fallback={<TableSkeleton rows={8} />}>
        <Needs />
      </Suspense>
    </>
  );
}

function NeedCard({ n }: { n: Need }) {
  const evidence = n.evidence as { url: string; note: string }[];
  return (
    <li className="rounded-2xl border border-rule bg-surface p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <p className="font-bold">{n.idea}</p>
        <span className="text-sm font-bold text-brand-deep tabular-nums" title="dor + pagar + facilidade">
          {n.score}/15
        </span>
      </div>
      <p className="mt-1 text-sm">{n.problem}</p>
      <p className="mt-1 text-[13px] text-ink-soft">
        {n.niche ? NICHE_LABEL[n.niche] : "—"} · {n.audience} · dor {n.pain}, pagar {n.pay}, facilidade {n.feasibility}
        {n.browserOnly ? " · só browser" : " · precisa de servidor"} · <span className="tabular-nums">{formatDateTime(n.createdAt)}</span>
      </p>
      {n.verdict && <p className="mt-2 text-[13px]">{n.verdict}</p>}
      {n.paySignals && <p className="mt-1 text-[13px] text-ink-soft">Sinais de pagamento: {n.paySignals}</p>}
      <ul className="mt-2 flex flex-col gap-1 text-[13px]">
        {evidence.map((e) => (
          <li key={e.url}>
            <a href={e.url} target="_blank" rel="noopener noreferrer nofollow" className="font-semibold text-brand-deep underline underline-offset-2 break-all">
              {new URL(e.url).hostname.replace(/^www\./, "")}
            </a>{" "}
            <span className="text-ink-soft">— {e.note}</span>
          </li>
        ))}
      </ul>
    </li>
  );
}

async function Needs() {
  await connection();
  await requireAdmin();
  const needs = await prisma.need.findMany({ orderBy: [{ score: "desc" }, { createdAt: "desc" }], take: 200 });
  const approved = needs.filter((n) => n.status === "APPROVED");
  const rejected = needs.filter((n) => n.status !== "APPROVED");

  return (
    <div>
      <SectionHead title="Aprovadas" note={`${approved.length} ideias candidatas a ferramenta`} />
      {approved.length ? (
        <ul className="flex flex-col gap-3">
          {approved.map((n) => (
            <NeedCard key={n.id} n={n} />
          ))}
        </ul>
      ) : (
        <p className="text-sm text-ink-soft">Ainda não há ideias aprovadas. O agente corre de 12 em 12 horas, um tema de cada vez.</p>
      )}
      {rejected.length > 0 && (
        <details className="mt-10">
          <summary className="cursor-pointer text-sm font-bold">Recusadas ({rejected.length})</summary>
          <ul className="mt-3 flex flex-col gap-3">
            {rejected.map((n) => (
              <NeedCard key={n.id} n={n} />
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
