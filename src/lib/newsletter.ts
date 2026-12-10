import { prisma } from "@/lib/prisma";
import { safeEqual, signFor } from "@/lib/auth";
import { BRAND, NICHES, SITE_URL, nicheSlug, type NicheSlug } from "@/lib/site";
import { getMessages } from "@/lib/i18n/messages";
import { fmt } from "@/lib/i18n/format";
import { DEFAULT_LOCALE, isLocale, localePath, type Locale } from "@/lib/i18n/config";
import { localizeProducts } from "@/lib/i18n/content";
import { isBlocked, missingMailConfig, smtpTransport, unsubscribeHeaders, unsubscribeUrl } from "@/lib/outreach/send";
import type { TaskResult } from "@/lib/autopilot/tasks";

// Weekly newsletter with double opt-in. Content comes only from the catalogue (no AI): the products published since
// the subscriber's last email, with their localized "best for" line and a link to the product page.

const MAX_PER_RUN = 200;
const DAY = 86_400_000;
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const localeOf = (l: string): Locale => (isLocale(l) ? l : DEFAULT_LOCALE);

/** Strict address grammar: nothing a mail library could read as a second recipient or a display name. */
export const EMAIL = /^[a-z0-9._%+-]{1,64}@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/;
const CONFIRM_DAYS = 7;

// Bound to the send time: a new request or a later unsubscribe invalidates older links, and links expire.
const confirmSig = (email: string, sentAt: Date) => signFor("newsletter", `${email.toLowerCase()}|${sentAt.getTime()}`);
export const confirmUrl = (email: string, sentAt: Date) =>
  `${SITE_URL}/api/subscribe/confirm?e=${encodeURIComponent(email)}&s=${confirmSig(email, sentAt)}`;
export const isConfirmSignature = (email: string, sentAt: Date | null, sig: string) =>
  !!sentAt && Date.now() - sentAt.getTime() < CONFIRM_DAYS * DAY && safeEqual(sig, confirmSig(email, sentAt));

const tracked = (path: string, campaign: string) =>
  `${SITE_URL}${path}?${new URLSearchParams({ utm_source: "newsletter", utm_medium: "email", utm_campaign: campaign })}`;

type Item = { title: string; text?: string; url: string };
type Mail = { heading: string; intro: string; items?: Item[]; button?: { label: string; url: string }; note?: string; list?: boolean };

function render(locale: Locale, to: string, m: Mail) {
  const t = getMessages(locale).newsletter;
  const postal = process.env.OUTREACH_POSTAL_ADDRESS?.trim() ?? "";
  const foot = [fmt(t.footerWhy, { brand: BRAND }), t.footerAffiliate, postal].filter(Boolean);
  const items = m.items ?? [];
  const html = `<!doctype html><html lang="${locale}"><body style="margin:0;background:#f5f2fc;font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#1d1530">
<div style="max-width:560px;margin:0 auto;padding:28px 20px">
<p style="margin:0 0 18px;font-weight:800;font-size:18px;color:#5b21b6">${esc(BRAND)}</p>
<div style="background:#fff;border-radius:12px;padding:24px">
<h1 style="margin:0 0 12px;font-size:21px;line-height:1.3">${esc(m.heading)}</h1>
<p style="margin:0 0 16px;line-height:1.55">${esc(m.intro)}</p>
${items.map((i) => `<p style="margin:0 0 14px;line-height:1.5"><a href="${esc(i.url)}" style="color:#6d28d9;font-weight:700">${esc(i.title)}</a>${i.text ? `<br><span style="color:#4b4363">${esc(i.text)}</span>` : ""}</p>`).join("\n")}
${m.button ? `<p style="margin:20px 0 4px"><a href="${esc(m.button.url)}" style="display:inline-block;background:#7c3aed;color:#fff;text-decoration:none;font-weight:700;padding:12px 20px;border-radius:8px">${esc(m.button.label)}</a></p>` : ""}
${m.note ? `<p style="margin:16px 0 0;font-size:13px;color:#6b6385">${esc(m.note)}</p>` : ""}
</div>
<p style="margin:18px 0 0;font-size:12px;line-height:1.5;color:#6b6385">${foot.map(esc).join("<br>")}${m.list ? `<br><a href="${esc(unsubscribeUrl(to))}" style="color:#6b6385">${esc(t.unsubscribe)}</a>` : ""}</p>
</div></body></html>`;
  const text = [
    m.heading,
    "",
    m.intro,
    "",
    ...items.flatMap((i) => [i.title, ...(i.text ? [i.text] : []), i.url, ""]),
    ...(m.button ? [`${m.button.label}: ${m.button.url}`, ""] : []),
    ...(m.note ? [m.note, ""] : []),
    "--",
    ...foot,
    ...(m.list ? [`${t.unsubscribe}: ${unsubscribeUrl(to)}`] : []),
  ].join("\n");
  return { html, text };
}

async function send(to: string, locale: Locale, subject: string, m: Mail) {
  const missing = missingMailConfig();
  if (missing.length) throw new Error(`Falta configurar no .env: ${missing.join(", ")}.`);
  if (!EMAIL.test(to)) throw new Error("Endereço de email inválido.");
  if (await isBlocked(to)) throw new Error("Endereço na lista de não contactar.");
  const { html, text } = render(locale, to, m);
  await smtpTransport().sendMail({ from: process.env.OUTREACH_FROM, to: { name: "", address: to }, subject, text, html, ...(m.list ? { headers: unsubscribeHeaders(to) } : {}) });
}

export async function sendConfirmation(s: { email: string; locale: string; confirmSentAt: Date | null }) {
  if (!s.confirmSentAt) throw new Error("Sem data de envio da confirmação.");
  const locale = localeOf(s.locale);
  const t = getMessages(locale).newsletter;
  await send(s.email, locale, fmt(t.confirmSubject, { brand: BRAND }), {
    heading: fmt(t.confirmSubject, { brand: BRAND }),
    intro: fmt(t.confirmText, { brand: BRAND }),
    button: { label: t.confirmButton, url: confirmUrl(s.email, s.confirmSentAt) },
    note: t.confirmIgnore,
  });
}

export async function sendWelcome(s: { email: string; locale: string }) {
  const locale = localeOf(s.locale);
  const m = getMessages(locale);
  const t = m.newsletter;
  await send(s.email, locale, fmt(t.welcomeSubject, { brand: BRAND }), {
    heading: fmt(t.welcomeSubject, { brand: BRAND }),
    intro: fmt(t.welcomeText, { brand: BRAND }),
    items: [
      ...(Object.keys(NICHES) as NicheSlug[]).map((n) => ({ title: m.niches[n].name, text: m.niches[n].scope, url: tracked(localePath(locale, `/${n}`), "welcome") })),
      { title: t.welcomeTools, url: tracked(localePath(locale, "/tools"), "welcome") },
    ],
    list: true,
  });
}

/** Daily task; each subscriber gets at most one email every 6 days, and only when something new was published. */
export async function sendWeeklyDigest(): Promise<TaskResult> {
  const now = Date.now();
  const subs = await prisma.subscriber.findMany({
    where: { status: "CONFIRMED", OR: [{ lastDigestAt: null }, { lastDigestAt: { lt: new Date(now - 6 * DAY) } }] },
    orderBy: { confirmedAt: "asc" },
    take: MAX_PER_RUN,
  });
  if (!subs.length) return { status: "SKIPPED", summary: "Nenhum inscrito à espera da newsletter." };
  if (missingMailConfig().length) return { status: "FAILED", summary: `Falta configurar no .env: ${missingMailConfig().join(", ")}.` };
  const products = await prisma.product.findMany({
    where: { status: "PUBLISHED", publishedAt: { gte: new Date(now - 14 * DAY) } },
    orderBy: { publishedAt: "desc" },
    select: { id: true, slug: true, niche: true, title: true, summary: true, bestFor: true, priceLabel: true, specsJson: true, prosJson: true, consJson: true, publishedAt: true },
  });
  const byLocale = new Map<Locale, typeof products>();
  let sent = 0;
  let failed = 0;
  let nothingNew = 0;
  for (const s of subs) {
    if (await isBlocked(s.email)) {
      await prisma.subscriber.update({ where: { id: s.id }, data: { status: "UNSUBSCRIBED" } });
      continue;
    }
    const locale = localeOf(s.locale);
    if (!byLocale.has(locale)) byLocale.set(locale, await localizeProducts(locale, products));
    const since = s.lastDigestAt?.getTime() ?? now - 7 * DAY;
    const fresh = byLocale.get(locale)!.filter((p) => p.publishedAt && p.publishedAt.getTime() > since).slice(0, 12);
    if (!fresh.length) {
      nothingNew++;
      continue;
    }
    const t = getMessages(locale).newsletter;
    try {
      await send(s.email, locale, fmt(t.digestSubject, { brand: BRAND }), {
        heading: fmt(t.digestSubject, { brand: BRAND }),
        intro: t.digestText,
        items: fresh.map((p) => ({ title: p.title, text: p.bestFor, url: tracked(localePath(locale, `/${nicheSlug(p.niche)}/${p.slug}`), "weekly") })),
        list: true,
      });
      await prisma.subscriber.update({ where: { id: s.id }, data: { lastDigestAt: new Date() } });
      sent++;
    } catch (e) {
      failed++;
      console.error("[newsletter] envio falhou", s.id, e instanceof Error ? e.message : e);
    }
  }
  const total = await prisma.subscriber.count({ where: { status: "CONFIRMED" } });
  const summary = `Newsletter: ${sent} enviadas, ${failed} falhadas, ${nothingNew} sem produtos novos (${total} inscritos confirmados).`;
  if (failed && !sent) return { status: "FAILED", summary };
  return sent ? { status: "SUCCESS", summary } : { status: "SKIPPED", summary };
}
