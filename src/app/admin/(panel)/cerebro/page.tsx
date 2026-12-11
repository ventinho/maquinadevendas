import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-session";
import { formatDateTime } from "@/lib/format";
import type { BriefFields } from "@/lib/brain-core";
import { NICHE_LABEL, PageHead, SectionHead, TableSkeleton } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Cérebro" };

const SCOPE_LABEL: Record<string, string> = { video: "Vídeos", faq: "Perguntas", outreach: "Emails", spy: "Espião", all: "Todos" };

export default function BrainPage() {
  return (
    <>
      <PageHead title="Cérebro" />
      <p className="-mt-3 mb-8 max-w-[70ch] text-sm text-ink-soft">
        A memória dos agentes. O documento-base de cada nicho diz para quem e como escrever; as lições semanais dizem o que resultou nos cliques e nas vendas. Os
        agentes dos vídeos, das perguntas frequentes, dos emails e o espião leem os dois antes de escrever, sem nunca passar por cima das regras do site.
      </p>
      <Suspense fallback={<TableSkeleton rows={8} />}>
        <Notes />
      </Suspense>
    </>
  );
}

function List({ label, items }: { label: string; items: string[] }) {
  if (!items.length) return null;
  return (
    <div>
      <dt className="text-[11px] font-bold tracking-[0.04em] text-ink-soft uppercase">{label}</dt>
      <dd>
        <ul className="mt-1 list-disc space-y-0.5 pl-5 text-sm">
          {items.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      </dd>
    </div>
  );
}

async function Notes() {
  await connection();
  await requireAdmin();
  const [briefs, lessons] = await Promise.all([
    prisma.brainNote.findMany({ where: { kind: "brief", active: true }, orderBy: { niche: "asc" } }),
    prisma.brainNote.findMany({ where: { kind: "lesson" }, orderBy: { createdAt: "desc" }, take: 60 }),
  ]);
  const active = lessons.filter((l) => l.active);
  const old = lessons.filter((l) => !l.active);

  return (
    <div>
      <section>
        <SectionHead title="Lições em uso" note="Atualizadas uma vez por semana pelo Super Cérebro" />
        {active.length ? (
          <ul className="flex flex-col gap-2">
            {active.map((l) => (
              <li key={l.id} className="rounded-xl border border-rule bg-surface p-3 text-sm">
                <p className="font-semibold">{String(l.pt)}</p>
                <p className="mt-1 text-[13px] text-ink-soft">
                  {SCOPE_LABEL[l.scope] ?? l.scope}
                  {l.niche ? ` · ${NICHE_LABEL[l.niche]}` : ""} · {l.evidence}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-ink-soft">Ainda não há lições. O Super Cérebro espera por pelo menos 100 visitas a produtos ou 10 cliques em 30 dias.</p>
        )}
      </section>

      <section>
        <SectionHead title="Documento-base por nicho" note="Reescrito de 30 em 30 dias" />
        {briefs.length ? (
          <div className="grid gap-4 lg:grid-cols-2">
            {briefs.map((b) => {
              const pt = b.pt as BriefFields;
              return (
                <article key={b.id} className="rounded-2xl border border-rule bg-surface p-4">
                  <header className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-bold">{b.niche ? NICHE_LABEL[b.niche] : "—"}</h3>
                    <span className="text-[12px] text-ink-soft tabular-nums">{formatDateTime(b.createdAt)}</span>
                  </header>
                  <dl className="flex flex-col gap-3">
                    <div>
                      <dt className="text-[11px] font-bold tracking-[0.04em] text-ink-soft uppercase">Público</dt>
                      <dd className="mt-1 text-sm">{pt.audience}</dd>
                    </div>
                    <List label="Dores" items={pt.pains} />
                    <List label="Frases que pesquisam" items={pt.searchPhrases} />
                    <List label="Objeções" items={pt.objections} />
                    <List label="Ângulos" items={pt.angles} />
                    <List label="Nunca dizer" items={pt.avoid} />
                    <div>
                      <dt className="text-[11px] font-bold tracking-[0.04em] text-ink-soft uppercase">Tom</dt>
                      <dd className="mt-1 text-sm">{pt.voice}</dd>
                    </div>
                  </dl>
                </article>
              );
            })}
          </div>
        ) : (
          <p className="text-sm text-ink-soft">Ainda não há documentos-base. O agente escreve um nicho por dia, começando pelos que têm produtos.</p>
        )}
      </section>

      {old.length > 0 && (
        <section>
          <SectionHead title="Lições anteriores" />
          <ul className="flex flex-col gap-1 text-sm text-ink-soft">
            {old.map((l) => (
              <li key={l.id}>
                <span className="tabular-nums">{formatDateTime(l.createdAt)}</span> · {String(l.pt)}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
