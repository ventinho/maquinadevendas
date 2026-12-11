import type { NicheValue } from "@/lib/product-input";
import nodemailer from "nodemailer";
import { prisma } from "@/lib/prisma";
import { safeEqual, signFor } from "@/lib/auth";
import { BRAND, nicheSlug } from "@/lib/site";
import { startOfUtcDay } from "@/lib/autopilot/budget";
import { composeEmail } from "./parse";
import { composeEmailHtml } from "./email-html";
import { marketOrUk } from "./markets";
import { localePath } from "@/lib/i18n/config";

// The prospecting agent sends right after writing (2026-12-10); "Aprovar e enviar" in the admin resends a failed one.

const env = (k: string) => process.env[k]?.trim() ?? "";
export const maxSendsPerDay = () => Number(process.env.OUTREACH_MAX_DAILY_SENDS) || 20;

/** Names of the .env values still missing before any email can go out. */
export function missingMailConfig(): string[] {
  return ["SMTP_HOST", "SMTP_USER", "SMTP_PASS", "OUTREACH_FROM", "OUTREACH_POSTAL_ADDRESS", "PUBLIC_BASE_URL"].filter((k) => !env(k));
}

const base = () => env("PUBLIC_BASE_URL").replace(/\/+$/, "");

export const unsubscribeUrl = (email: string) =>
  `${base()}/api/unsubscribe?e=${encodeURIComponent(email)}&s=${signFor("unsubscribe", email.toLowerCase())}`;

export const isUnsubscribeSignature = (email: string, sig: string) => {
  return safeEqual(sig, signFor("unsubscribe", email.toLowerCase()));
};

type DraftWithLinks = { toEmail: string; body: string; lead: { city: string | null }; product: { niche: NicheValue; slug: string } | null };
type DraftForHtml = DraftWithLinks & { subject: string; product: (DraftWithLinks["product"] & { title: string; bestFor: string; priceLabel: string | null; imageUrl: string | null }) | null };

const pageUrlOf = (d: DraftWithLinks) => {
  const slug = d.product?.slug ?? "";
  const q = new URLSearchParams({ utm_source: "outreach", utm_medium: "email", utm_campaign: slug || "outreach" });
  return d.product ? `${base()}${localePath(marketOrUk(d.lead.city).locale, `/${nicheSlug(d.product.niche)}/${slug}`)}?${q}` : base();
};

/** Branded HTML part (logo, clickable product card and button); the text part stays the fallback. */
export function fullHtml(d: DraftForHtml): string {
  const m = marketOrUk(d.lead.city);
  return composeEmailHtml({
    lang: m.locale === "en" ? "en" : m.code === "pt" ? "pt-PT" : m.locale,
    footer: m.footer,
    subject: d.subject,
    body: d.body,
    brand: BRAND,
    site: base(),
    logoUrl: `${base()}/icon-192.png`,
    pageUrl: pageUrlOf(d),
    product: d.product && { title: d.product.title, bestFor: m.locale === "en" ? d.product.bestFor : "", priceLabel: d.product.priceLabel, imageUrl: d.product.imageUrl?.startsWith("https://") ? d.product.imageUrl : null },
    postalAddress: env("OUTREACH_POSTAL_ADDRESS"),
    unsubscribeUrl: unsubscribeUrl(d.toEmail),
  });
}

/** Full text as it will be sent (also used for the preview in the admin). */
export function fullText(d: DraftWithLinks): string {
  const pageUrl = pageUrlOf(d);
  return composeEmail({
    footer: marketOrUk(d.lead.city).footer,
    body: d.body,
    brand: BRAND,
    site: base() || "(PUBLIC_BASE_URL)",
    pageUrl,
    postalAddress: env("OUTREACH_POSTAL_ADDRESS") || "(OUTREACH_POSTAL_ADDRESS em falta)",
    unsubscribeUrl: base() ? unsubscribeUrl(d.toEmail) : "(PUBLIC_BASE_URL)",
  });
}

export async function isBlocked(email: string): Promise<boolean> {
  const e = email.toLowerCase();
  return (await prisma.doNotContact.count({ where: { value: { in: [e, e.split("@")[1]] } } })) > 0;
}

/** Sends one approved draft. Throws a pt-PT message; the row ends SENT or FAILED (FAILED can be retried). */
/** SMTP transport from the .env (shared by outreach and the newsletter). */
export function smtpTransport() {
  const port = Number(env("SMTP_PORT")) || 587;
  return nodemailer.createTransport({
    host: env("SMTP_HOST"),
    port,
    secure: env("SMTP_SECURE") ? env("SMTP_SECURE") === "true" : port === 465,
    auth: { user: env("SMTP_USER"), pass: env("SMTP_PASS") },
    connectionTimeout: 20_000,
    greetingTimeout: 20_000,
  });
}

/** RFC 8058 one-click unsubscribe headers, required by Gmail/Yahoo for bulk senders and honoured by most clients. */
export function unsubscribeHeaders(email: string) {
  const fromAddress = /<([^>]+)>/.exec(env("OUTREACH_FROM"))?.[1] ?? env("OUTREACH_FROM");
  return { "List-Unsubscribe": `<${unsubscribeUrl(email)}>, <mailto:${fromAddress}?subject=unsubscribe>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" };
}

export async function sendOutreach(id: string): Promise<string> {
  const missing = missingMailConfig();
  if (missing.length) throw new Error(`Falta configurar no .env: ${missing.join(", ")}.`);
  const sentToday = await prisma.outreachEmail.count({ where: { OR: [{ status: "SENT", sentAt: { gte: startOfUtcDay() } }, { status: "SENDING" }] } });
  if (sentToday >= maxSendsPerDay()) throw new Error(`Limite diário de envios atingido (${sentToday}). Ajuste OUTREACH_MAX_DAILY_SENDS se quiser.`);

  // Atomic claim: a double click cannot send twice.
  const { count } = await prisma.outreachEmail.updateMany({ where: { id, status: { in: ["DRAFT", "FAILED"] } }, data: { status: "SENDING", errorMessage: null } });
  if (count === 0) throw new Error("Este email já foi enviado, rejeitado ou está a ser enviado.");
  const d = await prisma.outreachEmail.findUniqueOrThrow({ where: { id }, include: { product: { select: { niche: true, slug: true, title: true, bestFor: true, priceLabel: true, imageUrl: true } }, lead: { select: { id: true, companyName: true, city: true } } } });
  if (await isBlocked(d.toEmail)) {
    await prisma.outreachEmail.update({ where: { id }, data: { status: "REJECTED", errorMessage: "Na lista de não contactar." } });
    throw new Error("Este endereço pediu para não ser contactado. O rascunho foi rejeitado.");
  }
  let messageId: string | undefined;
  try {
    const info = await smtpTransport().sendMail({
      from: env("OUTREACH_FROM"),
      to: d.toEmail,
      subject: d.subject,
      text: fullText(d),
      html: fullHtml(d),
      headers: unsubscribeHeaders(d.toEmail),
    });
    messageId = info.messageId?.slice(0, 300);
  } catch (e) {
    // Only an SMTP failure may go back to FAILED (retryable): the server did not take the email.
    const msg = e instanceof Error ? e.message : "Falha no envio.";
    await prisma.outreachEmail.updateMany({ where: { id, status: "SENDING" }, data: { status: "FAILED", errorMessage: msg.slice(0, 500) } });
    throw new Error(`O servidor de email recusou o envio: ${msg.slice(0, 200)}`);
  }
  // Sent: from here on the row must never become retryable again, or the same email could go out twice.
  for (let attempt = 0; ; attempt++) {
    try {
      await prisma.$transaction([
        prisma.outreachEmail.update({ where: { id }, data: { status: "SENT", sentAt: new Date(), messageId, errorMessage: null } }),
        prisma.lead.update({ where: { id: d.lead.id }, data: { status: "SENT" } }),
      ]);
      break;
    } catch (e) {
      if (attempt >= 2) {
        console.error("[outreach] enviado mas não ficou registado", id, e);
        return `Email enviado para ${d.toEmail}, mas não ficou registado como enviado (fica "a enviar"). Não o reenvie.`;
      }
      await new Promise((r) => setTimeout(r, 1000 * (attempt + 1)));
    }
  }
  return `Email enviado para ${d.lead.companyName} (${d.toEmail}).`;
}
