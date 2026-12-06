"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-session";
import { nicheSlug } from "@/lib/site";
import { getSettings, runTaskNow, saveSettings } from "@/lib/autopilot/scheduler";
import { isTaskKey } from "@/lib/autopilot/tasks";
import { sendOutreach } from "@/lib/outreach/send";
import { copyProblems } from "@/lib/outreach/parse";

export type ActionState = { ok?: string; error?: string };

const refresh = () => revalidatePath("/admin/atividade");
const fail = (e: unknown): ActionState => ({ error: e instanceof Error ? e.message : "Ocorreu um erro inesperado." });
const id = (form: FormData) => z.string().min(1).max(40).parse(form.get("id"));

export async function togglePause(): Promise<void> {
  await requireAdmin();
  const s = await getSettings();
  await saveSettings({ ...s, paused: !s.paused });
  refresh();
}

export async function toggleTask(form: FormData): Promise<void> {
  await requireAdmin();
  const key = String(form.get("key"));
  if (!isTaskKey(key)) return;
  const s = await getSettings();
  await saveSettings({ ...s, off: s.off.includes(key) ? s.off.filter((k) => k !== key) : [...s.off, key] });
  refresh();
}

export async function runNowAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const key = String(form.get("key"));
  if (!isTaskKey(key)) return { error: "Agente desconhecido." };
  try {
    const r = await runTaskNow(key);
    refresh();
    return r.status === "FAILED" ? { error: r.summary } : { ok: r.summary };
  } catch (e) {
    return fail(e);
  }
}

export async function sendDraftAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  try {
    const msg = await sendOutreach(id(form));
    await prisma.agentActivity.create({ data: { agent: "outreach-sender", action: "send_outreach", status: "SUCCESS", summary: msg, trigger: "manual" } });
    refresh();
    return { ok: msg };
  } catch (e) {
    refresh();
    return fail(e);
  }
}

const DraftEdit = z.object({
  subject: z.string().trim().min(2, "Assunto demasiado curto.").max(150, "Assunto: no máximo 150 caracteres."),
  body: z.string().trim().min(40, "Texto demasiado curto.").max(2000, "Texto: no máximo 2000 caracteres."),
});

export async function saveDraftAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const parsed = DraftEdit.safeParse({ subject: form.get("subject"), body: form.get("body") });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const problems = copyProblems(parsed.data.subject, parsed.data.body);
  if (problems.length) return { error: `O texto não cumpre as regras: ${problems.join(", ")}.` };
  const { count } = await prisma.outreachEmail.updateMany({ where: { id: id(form), status: { in: ["DRAFT", "FAILED"] } }, data: parsed.data });
  refresh();
  return count ? { ok: "Rascunho guardado." } : { error: "Este email já não é um rascunho." };
}

export async function rejectDraftAction(form: FormData): Promise<void> {
  await requireAdmin();
  const d = await prisma.outreachEmail.findUnique({ where: { id: id(form) }, select: { id: true, leadId: true } });
  if (!d) return;
  await prisma.$transaction([
    prisma.outreachEmail.updateMany({ where: { id: d.id, status: { in: ["DRAFT", "FAILED"] } }, data: { status: "REJECTED" } }),
    prisma.lead.update({ where: { id: d.leadId }, data: { status: "SKIPPED", note: "rejeitado no admin" } }),
  ]);
  refresh();
}

/** Blocks the whole domain for good: the prospector never looks at it again. */
export async function blockLeadAction(form: FormData): Promise<void> {
  await requireAdmin();
  const d = await prisma.outreachEmail.findUnique({ where: { id: id(form) }, include: { lead: { select: { id: true, domain: true } } } });
  if (!d) return;
  await prisma.$transaction([
    prisma.doNotContact.upsert({ where: { value: d.lead.domain }, create: { value: d.lead.domain, reason: "bloqueado no admin" }, update: {} }),
    prisma.outreachEmail.updateMany({ where: { leadId: d.lead.id, status: { in: ["DRAFT", "FAILED"] } }, data: { status: "REJECTED" } }),
    prisma.lead.update({ where: { id: d.lead.id }, data: { status: "OPTED_OUT", note: "não contactar (admin)" } }),
  ]);
  refresh();
}

export async function applyProposalAction(form: FormData): Promise<void> {
  await requireAdmin();
  const p = await prisma.comparisonProposal.findUnique({ where: { id: id(form) }, include: { product: { select: { id: true, niche: true, slug: true } } } });
  if (!p || p.status !== "PENDING") return;
  await prisma.$transaction([
    prisma.product.update({ where: { id: p.productId }, data: { summary: p.summary, bestFor: p.bestFor, prosJson: p.prosJson ?? [], consJson: p.consJson ?? [] } }),
    prisma.comparisonProposal.update({ where: { id: p.id }, data: { status: "APPLIED", decidedAt: new Date() } }),
  ]);
  const n = nicheSlug(p.product.niche);
  revalidatePath(`/${n}`);
  revalidatePath(`/${n}/${p.product.slug}`);
  revalidatePath("/");
  refresh();
}

export async function discardProposalAction(form: FormData): Promise<void> {
  await requireAdmin();
  await prisma.comparisonProposal.updateMany({ where: { id: id(form), status: "PENDING" }, data: { status: "DISCARDED", decidedAt: new Date() } });
  refresh();
}
