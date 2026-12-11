import { z } from "zod";
import type { SpecValue } from "./catalog.ts";
import { TRANSLATED_LOCALES } from "./i18n/config.ts";

// Client bundles import NETWORKS from here: skip zod's `new Function` probe, which the CSP (no unsafe-eval) reports.
if (typeof window !== "undefined") z.config({ jitless: true });

export const NETWORKS = ["Digistore24", "Hotmart", "Kiwify"] as const;

const lines = (s: string) =>
  s
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

/** "Free plan: yes" lines → list-form specs; yes/no become booleans, plain numbers become numbers. */
export function parseSpecs(text: string): { label: string; value: SpecValue }[] | string {
  const out: { label: string; value: SpecValue }[] = [];
  for (const line of lines(text)) {
    const i = line.indexOf(":");
    if (i < 1) return `A linha "${line}" tem de estar no formato "Rótulo: valor".`;
    const label = line.slice(0, i).trim();
    const raw = line.slice(i + 1).trim();
    if (!raw) return `A especificação "${label}" não tem valor.`;
    const lower = raw.toLowerCase();
    const value: SpecValue = lower === "yes" ? true : lower === "no" ? false : /^-?\d+(\.\d+)?$/.test(raw) ? Number(raw) : raw;
    if (out.some((s) => s.label.toLowerCase() === label.toLowerCase())) return `A especificação "${label}" está repetida.`;
    out.push({ label, value });
  }
  return out;
}

export function specsToText(specs: { label: string; value: SpecValue }[]): string {
  return specs.map((s) => `${s.label}: ${s.value === true ? "yes" : s.value === false ? "no" : s.value}`).join("\n");
}

const text = (max: number) => z.string().trim().min(1, "Obrigatório.").max(max, `No máximo ${max} caracteres.`);
const utm = z
  .string()
  .trim()
  .min(1, "Obrigatório.")
  .max(80, "No máximo 80 caracteres.")
  .regex(/^[a-z0-9_-]+$/i, "Só letras, algarismos, - e _.");

/** Every niche, in menu order. Kept here (no Prisma import) because client bundles read it; must match enum Niche. */
export const NICHE_VALUES = ["B2B_SAAS", "WOMENS_WELLNESS", "PETS", "LANGUAGES"] as const satisfies readonly import("@prisma/client").Niche[];
export type NicheValue = (typeof NICHE_VALUES)[number];

export const ProductInput = z.object({
  niche: z.enum(NICHE_VALUES),
  tabId: z.string().min(1, "Escolha uma tab."),
  slug: z
    .string()
    .trim()
    .max(80, "No máximo 80 caracteres.")
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Palavras em minúsculas ligadas por hífenes."),
  title: text(120),
  summary: text(400),
  bestFor: text(160),
  imageUrl: z
    .string()
    .trim()
    .max(1000)
    .refine((u) => u === "" || /^https:\/\/\S+$/i.test(u), "Tem de ser um URL https:// completo.")
    .transform((u) => u || null),
  priceLabel: z.string().trim().max(60, "No máximo 60 caracteres.").transform((s) => s || null),
  specs: z.string().max(4000),
  pros: z.string().trim().min(1, "Indique pelo menos um ponto forte.").max(2000),
  cons: z.string().trim().min(1, "Indique pelo menos um ponto fraco: todas as comparações mostram um.").max(2000),
  affiliateUrl: z
    .string()
    .trim()
    .url("Tem de ser um URL completo.")
    .refine((u) => /^https?:\/\//i.test(u), "Tem de começar por http:// ou https://."),
  network: z.enum(NETWORKS),
  payoutMethod: z.enum(["PAYPAL", "BANK_TRANSFER", "OTHER"]),
  utmSource: utm,
  utmMedium: utm,
  utmCampaign: utm,
  commissionRate: z.coerce.number().min(0, "0–100.").max(100, "0–100."),
  status: z.enum(["DRAFT", "PUBLISHED", "PAUSED"]),
});

export type ProductFormState = { errors?: Record<string, string>; message?: string; values?: Record<string, string> };

/** Validates raw form data into Prisma-ready fields, or field errors keyed by input name. */
export function parseProductForm(form: FormData) {
  const values = Object.fromEntries([...form.entries()].map(([k, v]) => [k, typeof v === "string" ? v : ""]));
  const parsed = ProductInput.safeParse(values);
  const errors: Record<string, string> = {};
  if (!parsed.success) for (const issue of parsed.error.issues) errors[String(issue.path[0])] ??= issue.message;
  const specs = parseSpecs(values.specs ?? "");
  if (typeof specs === "string") errors.specs = specs;
  // Optional per-locale affiliate links (affiliateUrl_fr …); empty means "use the main link".
  const affiliateUrls: Record<string, string> = {};
  for (const l of TRANSLATED_LOCALES) {
    const u = (values[`affiliateUrl_${l}`] ?? "").trim();
    if (!u) continue;
    if (u.length > 1000 || !/^https?:\/\/\S+$/i.test(u) || !URL.canParse(u)) errors[`affiliateUrl_${l}`] = "Tem de ser um URL http(s):// completo.";
    else affiliateUrls[l] = u;
  }
  if (!parsed.success || typeof specs === "string" || Object.keys(errors).length) return { ok: false as const, errors, values };
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- raw specs text is replaced by specsJson
  const { specs: _s, pros, cons, ...rest } = parsed.data;
  return { ok: true as const, data: { ...rest, affiliateUrls, specsJson: specs, prosJson: lines(pros), consJson: lines(cons) }, values };
}
