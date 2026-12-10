"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { ADMIN_COOKIE, sessionIdFromToken } from "@/lib/auth";
import { requireAdmin, startSessionCookie } from "@/lib/admin-session";
import { changePassword, regenerateRecoveryCodes } from "@/lib/admin-auth";
import { parseProductForm, type ProductFormState } from "@/lib/product-input";
import { NICHES } from "@/lib/site";

export async function logout() {
  const store = await cookies();
  const id = sessionIdFromToken(store.get(ADMIN_COOKIE)?.value);
  if (id) await prisma.adminSession.deleteMany({ where: { id } });
  store.delete(ADMIN_COOKIE);
  redirect("/admin/login");
}

// ---------- conta ----------

export type AccountFormState = { error?: string; ok?: boolean; codes?: string[]; at?: number };

const field = (form: FormData, name: string) => {
  const v = form.get(name);
  return typeof v === "string" ? v.slice(0, 512) : "";
};

export async function changePasswordAction(_prev: AccountFormState, form: FormData): Promise<AccountFormState> {
  const session = await requireAdmin();
  const error = await changePassword(session.userId, {
    current: field(form, "current"),
    next: field(form, "password"),
    confirm: field(form, "confirm"),
    code: field(form, "code"),
  });
  if (error) return { error, at: Date.now() };
  // Every session (this one included) was deleted; this browser gets a new one.
  await startSessionCookie(session.userId);
  revalidatePath("/admin/conta");
  return { ok: true, at: Date.now() };
}

export async function regenerateCodesAction(_prev: AccountFormState, form: FormData): Promise<AccountFormState> {
  const session = await requireAdmin();
  const r = await regenerateRecoveryCodes(session.userId, field(form, "code"));
  return "error" in r ? { error: r.error, at: Date.now() } : { codes: r.codes, at: Date.now() };
}

export async function endSession(form: FormData) {
  const session = await requireAdmin();
  const id = z.string().min(1).parse(form.get("id"));
  await prisma.adminSession.deleteMany({ where: { id, userId: session.userId } });
  revalidatePath("/admin/conta");
}

export async function forgetDevice(form: FormData) {
  const session = await requireAdmin();
  const id = z.string().min(1).parse(form.get("id"));
  await prisma.adminDevice.deleteMany({ where: { id, userId: session.userId } });
  revalidatePath("/admin/conta");
}

export async function forgetAllDevices() {
  const session = await requireAdmin();
  await prisma.adminDevice.deleteMany({ where: { userId: session.userId } });
  revalidatePath("/admin/conta");
}

export async function endOtherSessions() {
  const session = await requireAdmin();
  await prisma.adminSession.deleteMany({ where: { userId: session.userId, id: { not: session.id } } });
  revalidatePath("/admin/conta");
}

const refreshPortal = () => {
  for (const slug of Object.keys(NICHES)) revalidatePath(`/${slug}`);
  revalidatePath("/admin", "layout");
};

/** Presentation video as soon as a product goes live; runs after the response so the admin is not kept waiting. */
const videoAfterPublish = (id: string) =>
  after(async () => (await import("@/lib/autopilot/jobs")).videoOnPublish(id));

/** Asks Bing & co. (IndexNow) to recrawl the product's pages, after the response. */
const indexNowAfter = (id: string) => after(async () => (await import("@/lib/indexnow")).pingProduct(id));

const isUnique = (e: unknown) => e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002";

export async function saveProduct(_prev: ProductFormState, form: FormData): Promise<ProductFormState> {
  await requireAdmin();
  const id = form.get("id");
  const parsed = parseProductForm(form);
  if (!parsed.ok) return { errors: parsed.errors, values: parsed.values };
  const { data } = parsed;

  const tab = await prisma.categoryTab.findUnique({ where: { id: data.tabId }, select: { niche: true } });
  if (!tab || tab.niche !== data.niche) return { errors: { tabId: "Esta tab pertence a outra secção." }, values: parsed.values };

  try {
    if (typeof id === "string" && id) {
      const current = await prisma.product.findUnique({ where: { id }, select: { publishedAt: true } });
      if (!current) return { message: "Este produto já não existe.", values: parsed.values };
      await prisma.product.update({
        where: { id },
        data: { ...data, publishedAt: data.status === "PUBLISHED" ? (current.publishedAt ?? new Date()) : current.publishedAt },
      });
      if (data.status === "PUBLISHED") { videoAfterPublish(id); indexNowAfter(id); }
    } else {
      const created = await prisma.product.create({ data: { ...data, publishedAt: data.status === "PUBLISHED" ? new Date() : null } });
      if (data.status === "PUBLISHED") { videoAfterPublish(created.id); indexNowAfter(created.id); }
    }
  } catch (e) {
    if (isUnique(e)) return { errors: { slug: "Outro produto desta secção já usa este slug." }, values: parsed.values };
    throw e;
  }
  refreshPortal();
  redirect("/admin/products?saved=1");
}

const StatusInput = z.object({ id: z.string().min(1), status: z.enum(["DRAFT", "PUBLISHED", "PAUSED"]) });

export async function setProductStatus(form: FormData) {
  await requireAdmin();
  const { id, status } = StatusInput.parse(Object.fromEntries(form));
  const current = await prisma.product.findUnique({ where: { id }, select: { publishedAt: true } });
  if (!current) return;
  await prisma.product.update({
    where: { id },
    data: { status, publishedAt: status === "PUBLISHED" ? (current.publishedAt ?? new Date()) : current.publishedAt },
  });
  if (status === "PUBLISHED") videoAfterPublish(id);
  indexNowAfter(id); // also when a page goes offline, so it drops out of the index sooner
  refreshPortal();
}

const TabInput = z.object({
  id: z.string().optional(),
  niche: z.enum(["B2B_SAAS", "WOMENS_WELLNESS"]),
  slug: z.string().trim().max(60, "Slug: no máximo 60 caracteres.").regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Slug: palavras em minúsculas ligadas por hífenes."),
  name: z.string().trim().min(1, "O nome é obrigatório.").max(60, "Nome: no máximo 60 caracteres."),
  sortOrder: z.coerce.number({ error: "A ordem tem de ser um número." }).int("A ordem tem de ser um número inteiro.").min(0, "A ordem vai de 0 a 999.").max(999, "A ordem vai de 0 a 999."),
});

export type TabFormState = { error?: string; ok?: boolean; at?: number; values?: { name: string; slug: string; sortOrder: string } };

export async function saveTab(_prev: TabFormState, form: FormData): Promise<TabFormState> {
  await requireAdmin();
  const raw = Object.fromEntries(form);
  // React resets the form after the action: send the typed values back so an error does not wipe them.
  const values = { name: String(raw.name ?? ""), slug: String(raw.slug ?? ""), sortOrder: String(raw.sortOrder ?? "") };
  const parsed = TabInput.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0].message, values, at: Date.now() };
  const { id, ...data } = parsed.data;
  try {
    if (id) {
      // Niche is fixed once created: products in the tab are bound to it.
      // eslint-disable-next-line @typescript-eslint/no-unused-vars -- niche is dropped on purpose
      const { niche: _n, ...editable } = data;
      await prisma.categoryTab.update({ where: { id }, data: editable });
    } else {
      await prisma.categoryTab.create({ data });
    }
  } catch (e) {
    if (isUnique(e)) return { error: "Outra tab desta secção já usa este slug.", values, at: Date.now() };
    throw e;
  }
  refreshPortal();
  return { ok: true, at: Date.now() };
}

export async function deleteTab(_prev: TabFormState, form: FormData): Promise<TabFormState> {
  await requireAdmin();
  const id = z.string().min(1).parse(form.get("id"));
  const used = await prisma.product.count({ where: { tabId: id } });
  if (used > 0) return { error: `Mova ou apague primeiro ${used === 1 ? "o produto" : `os ${used} produtos`} desta tab.` };
  try {
    await prisma.categoryTab.delete({ where: { id } });
  } catch (e) {
    // P2003: a product was attached between the count and the delete.
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2003") return { error: "Esta tab passou a ter produtos." };
    throw e;
  }
  refreshPortal();
  return { ok: true };
}

export type AgentFormState = { error?: string; values?: Record<string, string>; done?: { id: string; title: string; text: string } };

/** Manual agent trigger. Runs inline (10–60 s); every call is logged in AgentRun by recordRun. */
export async function runAgent(_prev: AgentFormState, form: FormData): Promise<AgentFormState> {
  await requireAdmin();
  const { StructureInput, RewriteInput, structureProduct, rewriteComparison } = await import("@/lib/agents");
  const fields = Object.fromEntries([...form.entries()].map(([k, v]) => [k, typeof v === "string" ? v : ""]));
  try {
    if (fields.agent === "structure") {
      const input = StructureInput.safeParse(fields);
      if (!input.success) return { error: input.error.issues[0].message, values: fields };
      const p = await structureProduct(input.data);
      if (input.data.publish) { videoAfterPublish(p.id); indexNowAfter(p.id); }
      revalidatePath("/admin", "layout");
      return { done: { ...p, text: input.data.publish ? "Produto publicado no site." : "Rascunho criado. Reveja-o e depois publique." } };
    }
    if (fields.agent === "rewrite") {
      const input = RewriteInput.safeParse(fields);
      if (!input.success) return { error: input.error.issues[0].message, values: fields };
      const p = await rewriteComparison(input.data);
      revalidatePath("/admin", "layout");
      return { done: { ...p, text: "Texto reescrito. Reveja-o e depois publique." } };
    }
    if (fields.agent === "translate") {
      if (!fields.productId) return { error: "Escolha um produto.", values: fields };
      const { translateProduct } = await import("@/lib/translate");
      const p = await translateProduct(fields.productId, { force: true });
      revalidatePath("/", "layout");
      return p ? { done: { id: p.id, title: p.title, text: `Traduzido para ${p.locales.join(", ")}.` } } : { error: "Nada para traduzir.", values: fields };
    }
    return { error: "Agente desconhecido.", values: fields };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "O agente falhou.", values: fields };
  }
}
