import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-session";
import { formatDateTime } from "@/lib/format";
import { fullHtml } from "@/lib/outreach/send";
import { PageHead, TableSkeleton } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Emails" };

export default function EmailsPage() {
  return (
    <>
      <PageHead title="Emails" />
      <p className="-mt-3 mb-8 max-w-[70ch] text-sm text-ink-soft">
        Todos os emails que o agente de prospeção enviou, do mais recente para o mais antigo. Abra um para o ver tal como chegou à empresa.
      </p>
      <Suspense fallback={<TableSkeleton rows={10} />}>
        <Emails />
      </Suspense>
    </>
  );
}

async function Emails() {
  await connection();
  await requireAdmin();
  const emails = await prisma.outreachEmail.findMany({
    where: { status: "SENT" },
    orderBy: { sentAt: "desc" },
    take: 300,
    include: {
      lead: { select: { companyName: true, website: true, city: true, status: true } },
      product: { select: { niche: true, slug: true, title: true, bestFor: true, priceLabel: true, imageUrl: true } },
    },
  });
  if (!emails.length) return <p className="text-sm text-ink-soft">Ainda não foi enviado nenhum email. O agente de prospeção escreve e envia a cada 3 horas.</p>;
  const optedOut = emails.filter((e) => e.lead.status === "OPTED_OUT").length;

  return (
    <>
      <p className="mb-4 text-sm tabular-nums">
        {emails.length} enviados{optedOut ? ` · ${optedOut} pediram para não ser contactados` : ""}
      </p>
      <ul className="flex flex-col gap-3">
        {emails.map((e) => (
          <li key={e.id} className="rounded-2xl border border-rule bg-surface">
            <details className="group">
              <summary className="flex cursor-pointer list-none flex-wrap items-baseline gap-x-4 gap-y-1 p-4 [&::-webkit-details-marker]:hidden">
                <span className="text-[13px] text-ink-soft tabular-nums">{e.sentAt ? formatDateTime(e.sentAt) : ""}</span>
                <span className="font-bold">{e.lead.companyName}</span>
                <span className="text-[13px] text-ink-soft">{e.toEmail}{e.lead.city ? ` · ${e.lead.city}` : ""}</span>
                <span className="basis-full text-sm sm:basis-auto">“{e.subject}”</span>
                <span className="text-[13px] text-ink-soft">sobre {e.product?.title ?? "(produto apagado)"}</span>
                {e.lead.status === "OPTED_OUT" && <span className="rounded-full border border-rule px-2 py-px text-[11px] font-bold uppercase">pediu para sair</span>}
                <span className="ml-auto text-[13px] font-semibold text-brand-deep group-open:hidden">Ver email</span>
              </summary>
              <div className="border-t border-rule p-2 sm:p-4">
                {/* The exact HTML that was sent, isolated: sandbox without scripts or same-origin access. */}
                <iframe title={`Email para ${e.lead.companyName}`} sandbox="" srcDoc={fullHtml(e)} loading="lazy" className="h-[640px] w-full rounded-xl border border-rule bg-paper" />
              </div>
            </details>
          </li>
        ))}
      </ul>
    </>
  );
}
