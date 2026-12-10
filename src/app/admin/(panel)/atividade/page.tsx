import type { Metadata } from "next";
import { Prisma } from "@prisma/client";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-session";
import { formatDateTime, formatUsd } from "@/lib/format";
import { autoSpentTodayUsd, dailyBudgetUsd } from "@/lib/autopilot/budget";
import { autopilotEnabled, getSettings, lastRuns } from "@/lib/autopilot/scheduler";
import { TASKS } from "@/lib/autopilot/tasks";
import { howToFix } from "@/lib/autopilot/fixes";
import type { Issue } from "@/lib/autopilot/supervisor";
import type { LinkIssue } from "@/lib/autopilot/jobs";
import { fullText, maxSendsPerDay, missingMailConfig } from "@/lib/outreach/send";
import { PageHead, SectionHead, StatusMark, TableSkeleton, btnMini, btnQuiet, row, td, tdNum, th, thNum } from "@/components/admin/ui";
import { DraftCard, RunNow } from "@/components/admin/ActivityControls";
import { applyProposalAction, blockLeadAction, discardProposalAction, rejectDraftAction, togglePause, toggleTask } from "./actions";

export const metadata: Metadata = { title: "Atividade dos agentes" };

const AGENT_LABEL: Record<string, string> = {
  ...Object.fromEntries(TASKS.map((t) => [t.key, t.name])),
  "outreach-sender": "Envio de email",
  prospector: "Prospeção B2B",
  "comparison-writer": "Reescrita de comparação",
  "comparison-refresher": "Atualizar comparações",
  "catalog-structurer": "Estruturar produto",
  "video-scriptwriter": "Guião de vídeo",
};

export default function ActivityPage() {
  return (
    <>
      <PageHead title="Atividade dos agentes" />
      <p className="-mt-3 mb-8 max-w-[75ch] text-sm text-ink-soft">
        Os agentes trabalham sozinhos 24 horas por dia, dentro do teto diário de gasto: encontram e publicam produtos, fazem e
        publicam os vídeos e enviam os emails de prospeção. O supervisor verifica tudo de hora a hora; qualquer erro aparece aqui a
        vermelho, com a forma de o corrigir. As propostas de comparação continuam a esperar pela sua aprovação.
      </p>
      <Suspense fallback={<TableSkeleton rows={12} />}>
        <Activity />
      </Suspense>
    </>
  );
}

const ago = (d?: Date) => (d ? formatDateTime(d) : "nunca");

async function Activity() {
  await connection();
  await requireAdmin();
  const [settings, last, spent, drafts, sent, proposals, audit, activities, runs, leadCounts, lastByAgent] = await Promise.all([
    getSettings(),
    lastRuns(),
    autoSpentTodayUsd(),
    prisma.outreachEmail.findMany({
      where: { status: { in: ["DRAFT", "FAILED"] } },
      orderBy: { createdAt: "desc" },
      take: 30,
      include: { lead: true, product: { select: { title: true, niche: true, slug: true } } },
    }),
    prisma.outreachEmail.findMany({ where: { status: "SENT" }, orderBy: { sentAt: "desc" }, take: 10, include: { lead: { select: { companyName: true, status: true } } } }),
    prisma.comparisonProposal.findMany({
      where: { status: "PENDING" },
      orderBy: { createdAt: "desc" },
      take: 10,
      include: { product: { select: { id: true, title: true, summary: true, bestFor: true, prosJson: true, consJson: true } } },
    }),
    prisma.agentActivity.findFirst({ where: { agent: "link-auditor", status: { not: "SKIPPED" } }, orderBy: { createdAt: "desc" } }),
    prisma.agentActivity.findMany({ orderBy: { createdAt: "desc" }, take: 40 }),
    prisma.agentRun.findMany({ orderBy: { createdAt: "desc" }, take: 40 }),
    prisma.lead.groupBy({ by: ["status"], _count: true }),
    Promise.all(TASKS.map((t) => prisma.agentActivity.findFirst({ where: { agent: t.key }, orderBy: { createdAt: "desc" } }))),
  ]);

  const enabled = autopilotEnabled();
  const budget = dailyBudgetUsd();
  const pct = budget > 0 ? Math.min(100, (spent / budget) * 100) : 100;
  const missingMail = missingMailConfig();
  const issues = ((audit?.detailJson as { issues?: LinkIssue[] } | null)?.issues ?? []) as LinkIssue[];
  // The last check that produced a list: a skipped (budget) or crashed run must not hide the problems.
  const check = await prisma.agentActivity.findFirst({ where: { agent: "supervisor", status: { in: ["SUCCESS", "FAILED"] }, NOT: { detailJson: { equals: Prisma.DbNull } } }, orderBy: { createdAt: "desc" } });
  const problems = ((check?.detailJson as { issues?: Issue[] } | null)?.issues ?? []) as Issue[];
  const count = (s: string) => leadCounts.find((c) => c.status === s)?._count ?? 0;

  const timeline = [
    ...activities.map((a) => ({ id: a.id, at: a.createdAt, agent: a.agent, status: a.status, summary: a.summary, cost: a.costUsd, trigger: a.trigger })),
    ...runs.map((r) => ({ id: r.id, at: r.createdAt, agent: r.agentName, status: r.status, summary: r.errorMessage ? `${r.logSummary}: ${r.errorMessage}` : r.logSummary, cost: r.estimatedCostUsd, trigger: r.trigger })),
  ]
    .sort((a, b) => b.at.getTime() - a.at.getTime())
    .slice(0, 50);

  return (
    <>
      {/* Estado geral */}
      <section aria-label="Estado" className="grid gap-4 rounded-2xl border border-rule bg-surface p-4 sm:grid-cols-[1fr_auto] sm:items-center sm:p-5">
        <div>
          <p className="text-sm font-bold">
            {!enabled ? "Agentes automáticos desligados neste servidor (AGENTS_AUTOPILOT)." : settings.paused ? "Agentes em pausa." : "Agentes a trabalhar 24/7."}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px]">
            <div className="h-2 w-40 overflow-hidden rounded-full bg-band" role="img" aria-label={`Gasto hoje ${formatUsd(spent)} de ${formatUsd(budget)}`}>
              <div className="h-full bg-brand" style={{ width: `${pct}%` }} />
            </div>
            <span className="tabular-nums">
              {formatUsd(spent)} de {formatUsd(budget)} hoje (UTC)
            </span>
          </div>
        </div>
        {enabled && (
          <form action={togglePause}>
            <button type="submit" className={btnQuiet}>{settings.paused ? "Retomar agentes" : "Pausar todos"}</button>
          </form>
        )}
      </section>

      {/* Problemas encontrados pelo supervisor */}
      {problems.length > 0 && check && (
        <section aria-labelledby="problemas" className="mt-6 rounded-2xl border border-alert/40 bg-alert-soft p-4 sm:p-5">
          <h2 id="problemas" className="text-base font-extrabold text-alert">
            Problemas a corrigir (<span className="tabular-nums">{problems.length}</span>)
          </h2>
          <p className="mt-1 text-[13px] text-ink-soft">Verificado pelo supervisor em {formatDateTime(check.createdAt)}.</p>
          <ul className="mt-3 divide-y divide-alert/20">
            {problems.map((p, i) => (
              <li key={i} className="py-3 first:pt-0 last:pb-0">
                <p className="text-sm">
                  <span className="font-bold text-alert">{p.area}:</span> {p.problem}
                </p>
                <p className="mt-1 text-[13px]">
                  <span className="font-bold">Como corrigir:</span> {p.fix}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Agentes */}
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {TASKS.map((t, i) => {
          const off = settings.off.includes(t.key);
          const l = lastByAgent[i];
          const next = last[t.key] ? new Date(last[t.key]!.getTime() + t.everyMin * 60_000) : null;
          return (
            <article key={t.key} className="flex flex-col gap-2 rounded-2xl border border-rule bg-surface p-4">
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-base font-extrabold">{t.name}</h2>
                <form action={toggleTask}>
                  <input type="hidden" name="key" value={t.key} />
                  <button type="submit" className={btnMini} aria-pressed={!off}>{off ? "Desligado" : "Ligado"}</button>
                </form>
              </div>
              <p className="text-[13px] text-ink-soft">{t.description}</p>
              <p className="text-[13px] tabular-nums">
                A cada {t.everyMin >= 1440 ? `${t.everyMin / 1440} dia` : `${t.everyMin / 60} h`} · última {ago(last[t.key])}
                {enabled && !settings.paused && !off && next ? ` · próxima ${formatDateTime(next < new Date() ? new Date() : next)}` : ""}
              </p>
              {l && (
                <p className={`text-[13px] ${l.status === "FAILED" ? "text-alert" : ""}`}>
                  <StatusMark status={l.status} /> {l.summary}
                </p>
              )}
              {l?.status === "FAILED" && (t.key !== "supervisor" || !l.detailJson) && (
                <p className="rounded-lg bg-alert-soft px-3 py-2 text-[13px]">
                  <span className="font-bold text-alert">Como corrigir:</span> {howToFix(l.summary)}
                </p>
              )}
              <div className="mt-auto flex flex-wrap gap-2 pt-1">
                <RunNow taskKey={t.key} />
                {(t.key === "digistore-session" || t.key === "hotmart-scout") && (
                  // Served by Caddy (noVNC of the VPS browser), not by Next: a plain link.
                  <a href="/admin/browser/vnc.html?path=admin/browser/websockify&autoconnect=1&resize=scale" target="_blank" rel="noopener" className={btnQuiet}>
                    Abrir o browser da VPS
                  </a>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {/* Emails por enviar (os que falharam ou ficaram para amanhã) */}
      <SectionHead
        title={`Emails por enviar (${drafts.length})`}
        note={
          <span className="tabular-nums">
            {count("DRAFTED") + count("SENT") + count("SKIPPED") + count("OPTED_OUT")} empresas vistas · {count("SENT")} contactadas · {count("OPTED_OUT")} não contactar · máx. {maxSendsPerDay()} envios/dia
          </span>
        }
      />
      {missingMail.length > 0 && (
        <p className="mb-4 rounded-xl border border-brand bg-brand-soft px-4 py-2.5 text-sm text-brand-darker">
          Para enviar, falta no .env: <strong>{missingMail.join(", ")}</strong>. Os emails continuam a ser escritos e ficam aqui.
        </p>
      )}
      {drafts.length === 0 ? (
        <p className="text-sm text-ink-soft">Nenhum email por enviar. O agente de prospeção escreve e envia novos a cada 3 horas.</p>
      ) : (
        <div className="flex flex-col gap-4">
          {drafts.map((d) => (
            <DraftCard
              key={d.id}
              d={{
                id: d.id,
                company: d.lead.companyName,
                website: d.lead.website,
                email: d.toEmail,
                city: d.lead.city,
                category: d.lead.category,
                signals: (d.lead.signalsJson as string[]) ?? [],
                product: d.product?.title ?? "(produto apagado)",
                subject: d.subject,
                body: d.body,
                preview: fullText(d),
                failed: d.status === "FAILED" ? d.errorMessage ?? "Falhou" : null,
                created: formatDateTime(d.createdAt),
                canSend: missingMail.length === 0,
              }}
              rejectAction={rejectDraftAction}
              blockAction={blockLeadAction}
            />
          ))}
        </div>
      )}
      {sent.length > 0 && (
        <details className="mt-4 text-sm">
          <summary className="cursor-pointer font-semibold">Últimos enviados ({sent.length})</summary>
          <ul className="mt-2 space-y-1">
            {sent.map((s) => (
              <li key={s.id} className="tabular-nums">
                {s.sentAt ? formatDateTime(s.sentAt) : ""} · {s.lead.companyName} · {s.toEmail} · “{s.subject}”{s.lead.status === "OPTED_OUT" ? " · pediu para sair" : ""}
              </li>
            ))}
          </ul>
        </details>
      )}

      {/* Propostas de comparação */}
      <SectionHead title={`Comparações para rever (${proposals.length})`} note="O texto publicado só muda quando aplica a proposta." />
      {proposals.length === 0 ? (
        <p className="text-sm text-ink-soft">Sem propostas. O agente propõe texto novo para comparações publicadas há mais de 30 dias.</p>
      ) : (
        <div className="flex flex-col gap-4">
          {proposals.map((p) => (
            <article key={p.id} className="rounded-2xl border border-rule bg-surface p-4">
              <h3 className="font-extrabold">
                <Link href={`/admin/products/${p.product.id}`} className="no-underline hover:underline">{p.product.title}</Link>
              </h3>
              <div className="mt-3 grid gap-4 text-sm md:grid-cols-2">
                <Version label="Atual" summary={p.product.summary} bestFor={p.product.bestFor} pros={p.product.prosJson} cons={p.product.consJson} />
                <Version label="Proposta" summary={p.summary} bestFor={p.bestFor} pros={p.prosJson} cons={p.consJson} />
              </div>
              <div className="mt-3 flex gap-2">
                <form action={applyProposalAction}>
                  <input type="hidden" name="id" value={p.id} />
                  <button type="submit" className={btnMini}>Aplicar no site</button>
                </form>
                <form action={discardProposalAction}>
                  <input type="hidden" name="id" value={p.id} />
                  <button type="submit" className={btnMini}>Descartar</button>
                </form>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Auditoria de links */}
      <SectionHead title="Links com problemas" note={audit ? `Última auditoria: ${formatDateTime(audit.createdAt)}` : "Ainda não houve auditoria."} />
      {issues.length === 0 ? (
        <p className="text-sm text-ink-soft">{audit ? "Todos os links verificados responderam." : "A auditoria corre uma vez por dia."}</p>
      ) : (
        <div className="scroll-x overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-sm">
            <thead className="border-b border-rule bg-band">
              <tr>
                <th scope="col" className={th}>Produto</th>
                <th scope="col" className={th}>Link</th>
                <th scope="col" className={th}>Problema</th>
              </tr>
            </thead>
            <tbody>
              {issues.map((i, k) => (
                <tr key={k} className={row}>
                  <td className={`${td} font-semibold`}>
                    <Link href={`/admin/products/${i.productId}`} className="no-underline hover:underline">{i.title}</Link>
                  </td>
                  <td className={`${td} max-w-[40ch] break-all`}>{i.kind}: {i.url}</td>
                  <td className={td}>{i.problem}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Histórico */}
      <SectionHead title="Trabalho de todos os agentes" note="Tarefas automáticas, execuções da API e ações no admin" />
      <div className="scroll-x overflow-x-auto">
        <table className="w-full min-w-[860px] border-collapse text-sm">
          <thead className="border-b border-rule bg-band">
            <tr>
              <th scope="col" className={th}>Data</th>
              <th scope="col" className={th}>Agente</th>
              <th scope="col" className={th}>Origem</th>
              <th scope="col" className={thNum}>Custo</th>
              <th scope="col" className={th}>Estado</th>
              <th scope="col" className={th}>Resumo</th>
            </tr>
          </thead>
          <tbody>
            {timeline.map((e) => (
              <tr key={e.id} className={row}>
                <td className={`${td} whitespace-nowrap text-ink-soft tabular-nums`}>{formatDateTime(e.at)}</td>
                <td className={`${td} font-semibold whitespace-nowrap`}>{AGENT_LABEL[e.agent] ?? e.agent}</td>
                <td className={`${td} whitespace-nowrap`}>{e.trigger === "auto" ? "automático" : "manual"}</td>
                <td className={tdNum}>{formatUsd(e.cost)}</td>
                <td className={td}><StatusMark status={e.status} /></td>
                <td className={`${td} max-w-[64ch]`}>{e.summary}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function Version({ label, summary, bestFor, pros, cons }: { label: string; summary: string; bestFor: string; pros: unknown; cons: unknown }) {
  const list = (v: unknown) => (Array.isArray(v) ? (v as string[]) : []);
  return (
    <div className="rounded-xl bg-band p-3">
      <p className="text-[11px] font-bold tracking-[0.04em] uppercase">{label}</p>
      <p className="mt-1">{summary}</p>
      <p className="mt-1 text-[13px]"><strong>Para quem:</strong> {bestFor}</p>
      <p className="mt-1 text-[13px]"><strong>Prós:</strong> {list(pros).join(" · ")}</p>
      <p className="mt-1 text-[13px]"><strong>Contras:</strong> {list(cons).join(" · ")}</p>
    </div>
  );
}
