"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { ADMIN_COOKIE } from "@/lib/auth";
import { requireAdmin } from "@/lib/admin-session";
import { parseProductForm, type ProductFormState } from "@/lib/product-input";
import { NICHES } from "@/lib/site";

export async function logout() {
  (await cookies()).delete(ADMIN_COOKIE);
  redirect("/admin/login");
}

const refreshPortal = () => {
  for (const slug of Object.keys(NICHES)) revalidatePath(`/${slug}`);
  revalidatePath("/admin", "layout");
};

const isUnique = (e: unknown) => e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002";

export async function saveProduct(_prev: ProductFormState, form: FormData): Promise<ProductFormState> {
  await requireAdmin();
  const id = form.get("id");
  const parsed = parseProductForm(form);
  if (!parsed.ok) return { errors: parsed.errors, values: parsed.values };
  const { data } = parsed;

  const tab = await prisma.categoryTab.findUnique({ where: { id: data.tabId }, select: { niche: true } });
  if (!tab || tab.niche !== data.niche) return { errors: { tabId: "This tab belongs to another section." }, values: parsed.values };

  try {
    if (typeof id === "string" && id) {
      const current = await prisma.product.findUnique({ where: { id }, select: { publishedAt: true } });
      if (!current) return { message: "This product no longer exists.", values: parsed.values };
      await prisma.product.update({
        where: { id },
        data: { ...data, publishedAt: data.status === "PUBLISHED" ? (current.publishedAt ?? new Date()) : current.publishedAt },
      });
    } else {
      await prisma.product.create({ data: { ...data, publishedAt: data.status === "PUBLISHED" ? new Date() : null } });
    }
  } catch (e) {
    if (isUnique(e)) return { errors: { slug: "Another product in this section already uses this slug." }, values: parsed.values };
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
  refreshPortal();
}

const TabInput = z.object({
  id: z.string().optional(),
  niche: z.enum(["B2B_SAAS", "WOMENS_WELLNESS"]),
  slug: z.string().trim().max(60).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Slug: lower-case words joined by hyphens."),
  name: z.string().trim().min(1, "Name is required.").max(60),
  sortOrder: z.coerce.number().int().min(0).max(999),
});

export type TabFormState = { error?: string; ok?: boolean; at?: number };

export async function saveTab(_prev: TabFormState, form: FormData): Promise<TabFormState> {
  await requireAdmin();
  const parsed = TabInput.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { id, ...data } = parsed.data;
  try {
    if (id) {
      // Niche is fixed once created: products in the tab are bound to it.
      const { niche: _n, ...editable } = data;
      await prisma.categoryTab.update({ where: { id }, data: editable });
    } else {
      await prisma.categoryTab.create({ data });
    }
  } catch (e) {
    if (isUnique(e)) return { error: "Another tab in this section already uses this slug." };
    throw e;
  }
  refreshPortal();
  return { ok: true, at: Date.now() };
}

export async function deleteTab(_prev: TabFormState, form: FormData): Promise<TabFormState> {
  await requireAdmin();
  const id = z.string().min(1).parse(form.get("id"));
  const used = await prisma.product.count({ where: { tabId: id } });
  if (used > 0) return { error: `Move or delete its ${used} product${used === 1 ? "" : "s"} first.` };
  try {
    await prisma.categoryTab.delete({ where: { id } });
  } catch (e) {
    // P2003: a product was attached between the count and the delete.
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2003") return { error: "This tab now has products." };
    throw e;
  }
  refreshPortal();
  return { ok: true };
}
