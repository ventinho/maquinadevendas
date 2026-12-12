import { prisma } from "@/lib/prisma";
import { safeEqual, signFor } from "@/lib/auth";
import { BRAND, NICHES, SITE_URL, nicheSlug, type NicheSlug } from "@/lib/site";
import { getMessages } from "@/lib/i18n/messages";
import { fmt } from "@/lib/i18n/format";
import { DEFAULT_LOCALE, isLocale, localePath, type Locale } from "@/lib/i18n/config";
import { localizeProducts, localizeTabs } from "@/lib/i18n/content";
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

type Item = { title: string; text?: string; url: string; image?: string | null; price?: string | null; cta?: string };
type Mail = { preheader?: string; heading: string; intro: string; items?: Item[]; button?: { label: string; url: string }; note?: string; list?: boolean };

// Email-safe palette from DESIGN.md (solid tones only; email clients drop CSS variables).
const C = { night: "#1a1030", brand: "#7c3aed", deep: "#6d28d9", soft: "#ede9fe", lilac: "#c4b5fd", page: "#f4f1fb", ink: "#1d1530", body: "#463d5c", muted: "#6b6385", rule: "#e6e0f5" };
const FONT = "Archivo, 'Segoe UI', Helvetica, Arial, sans-serif";

/** Table layout + inline styles: the only markup Gmail, Outlook and Apple Mail all render the same way. */
export function render(locale: Locale, to: string, m: Mail) {
  const t = getMessages(locale).newsletter;
  const postal = process.env.OUTREACH_POSTAL_ADDRESS?.trim() ?? "";
  const foot = [fmt(t.footerWhy, { brand: BRAND }), t.footerAffiliate, postal].filter(Boolean);
  const items = m.items ?? [];
  const home = `${SITE_URL}${localePath(locale, "/")}`;

  const row = (i: Item, last: boolean) => `<tr><td style="padding:18px 0;${last ? "" : `border-bottom:1px solid ${C.rule};`}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
${i.image && /^https:\/\//.test(i.image) ? `<td width="76" valign="top" style="padding-right:16px"><a href="${esc(i.url)}"><img src="${esc(i.image)}" width="76" height="76" alt="" style="display:block;width:76px;height:76px;border-radius:10px;object-fit:cover;background:${C.soft};border:0"></a></td>` : ""}
<td valign="top" style="font-family:${FONT}">
<a href="${esc(i.url)}" style="color:${C.ink};text-decoration:none;font-size:17px;font-weight:800;line-height:1.3">${esc(i.title)}</a>
${i.text ? `<p style="margin:5px 0 0;font-size:14px;line-height:1.5;color:${C.body}">${esc(i.text)}</p>` : ""}
<p style="margin:9px 0 0;font-size:14px;line-height:1.4">${i.price ? `<span style="color:${C.ink};font-weight:700;font-variant-numeric:tabular-nums">${esc(i.price)}</span><span style="color:${C.lilac}">&nbsp;&nbsp;·&nbsp;&nbsp;</span>` : ""}<a href="${esc(i.url)}" style="color:${C.deep};font-weight:700;text-decoration:underline;text-underline-offset:3px">${esc(i.cta ?? t.open)}&nbsp;&rarr;</a></p>
</td></tr></table></td></tr>`;

  const html = `<!doctype html>
<html lang="${locale}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>${esc(m.heading)}</title>
<style>@media (max-width:620px){.px{padding-left:22px!important;padding-right:22px!important}.h1{font-size:24px!important}}a:hover{color:${C.brand}!important}</style></head>
<body style="margin:0;padding:0;background:${C.page};-webkit-text-size-adjust:100%">
${m.preheader ? `<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:${C.page}">${esc(m.preheader)}</div>` : ""}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.page}"><tr><td align="center" style="padding:28px 12px 36px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px">
<tr><td class="px" style="background:${C.night};border-radius:16px 16px 0 0;padding:22px 36px">
<a href="${esc(home)}" style="text-decoration:none;font-family:${FONT};font-size:19px;font-weight:800;color:#ffffff;letter-spacing:-0.01em">
<span style="display:inline-block;width:9px;height:20px;border-radius:3px;background:${C.brand};vertical-align:-3px"></span><span style="display:inline-block;width:9px;height:15px;border-radius:3px;background:#ffffff;margin:0 10px 0 3px;vertical-align:-3px"></span>${esc(BRAND)}</a>
</td></tr>
<tr><td class="px" style="background:#ffffff;padding:34px 36px ${items.length ? 14 : 34}px;font-family:${FONT}">
<h1 class="h1" style="margin:0;font-size:27px;line-height:1.2;font-weight:800;color:${C.ink};letter-spacing:-0.02em">${esc(m.heading)}</h1>
<p style="margin:12px 0 0;font-size:16px;line-height:1.6;color:${C.body}">${esc(m.intro)}</p>
${m.button ? `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-top:26px"><tr><td style="border-radius:10px;background:${C.brand}"><a href="${esc(m.button.url)}" style="display:inline-block;padding:14px 26px;font-family:${FONT};font-size:16px;font-weight:700;color:#ffffff;text-decoration:none;border-radius:10px">${esc(m.button.label)}</a></td></tr></table>` : ""}
${m.note ? `<p style="margin:22px 0 0;font-size:13px;line-height:1.55;color:${C.muted}">${esc(m.note)}</p>` : ""}
${items.length ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:14px">${items.map((i, n) => row(i, n === items.length - 1)).join("\n")}</table>` : ""}
</td></tr>
<tr><td class="px" style="background:${C.soft};border-radius:0 0 16px 16px;padding:22px 36px;font-family:${FONT};font-size:12px;line-height:1.6;color:${C.muted}">
${foot.map(esc).join("<br>")}${m.list ? `<br><a href="${esc(unsubscribeUrl(to))}" style="color:${C.deep};text-decoration:underline">${esc(t.unsubscribe)}</a>` : ""}
</td></tr>
</table></td></tr></table></body></html>`;
  const text = [
    m.heading,
    "",
    m.intro,
    "",
    ...items.flatMap((i) => [i.title, ...(i.text ? [i.text] : []), ...(i.price ? [i.price] : []), i.url, ""]),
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
    preheader: t.confirmButton,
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

/** The niche of the page the subscriber signed up on ("/fr/pets/x" -> "pets"), if any. */
export const nicheOfSource = (source: string | null): NicheSlug | null =>
  (source?.split("/").find((seg) => seg in NICHES) as NicheSlug | undefined) ?? null;

// Day 2: the most clicked products of the sign-up niche. Day 5: the "who each option suits" pages and the tools.
const STEP_DAYS = [2, 5];

/** Welcome sequence from catalogue data only (no AI). Each step also counts as the subscriber's last email. */
async function sendWelcomeSequence(now: number): Promise<{ sent: number; failed: number }> {
  const subs = await prisma.subscriber.findMany({ where: { status: "CONFIRMED", welcomeStep: { lt: STEP_DAYS.length } }, take: MAX_PER_RUN });
  let sent = 0;
  let failed = 0;
  for (const s of subs) {
    const step = s.welcomeStep;
    if (!s.confirmedAt || now - s.confirmedAt.getTime() < STEP_DAYS[step] * DAY) continue;
    if (await isBlocked(s.email)) {
      await prisma.subscriber.update({ where: { id: s.id }, data: { status: "UNSUBSCRIBED" } });
      continue;
    }
    const locale = localeOf(s.locale);
    const m = getMessages(locale);
    const t = m.newsletter;
    const slug = nicheOfSource(s.source);
    const where = { status: "PUBLISHED" as const, ...(slug ? { niche: NICHES[slug].niche } : {}) };
    let mail: Mail;
    if (step === 0) {
      const top = await localizeProducts(locale, await prisma.product.findMany({ where, orderBy: [{ clicksCount: "desc" }, { publishedAt: "desc" }], take: 5 }));
      mail = {
        heading: fmt(t.seq1Subject, { brand: BRAND }),
        intro: fmt(t.seq1Text, { niche: slug ? m.niches[slug].name : BRAND }),
        items: top.map((p) => ({ title: p.title, text: p.bestFor, image: p.imageUrl, price: p.priceLabel, url: tracked(localePath(locale, `/${nicheSlug(p.niche)}/${p.slug}`), "welcome-2") })),
        list: true,
      };
    } else {
      const tabs = await localizeTabs(
        locale,
        (await prisma.categoryTab.findMany({
          where: slug ? { niche: NICHES[slug].niche } : {},
          select: { id: true, slug: true, name: true, niche: true, _count: { select: { products: { where: { status: "PUBLISHED" } } } } },
        }))
          .filter((x) => x._count.products >= 2)
          .sort((a, b) => b._count.products - a._count.products)
          .slice(0, 5),
      );
      mail = {
        heading: fmt(t.seq2Subject, { brand: BRAND }),
        intro: t.seq2Text,
        items: [
          ...tabs.map((x) => ({ title: fmt(m.compare.bestHeading, { tab: x.name }), url: tracked(localePath(locale, `/${nicheSlug(x.niche)}/best/${x.slug}`), "welcome-5") })),
          { title: t.welcomeTools, url: tracked(localePath(locale, "/tools"), "welcome-5") },
        ],
        list: true,
      };
    }
    try {
      if (mail.items?.length) await send(s.email, locale, mail.heading, mail);
      await prisma.subscriber.update({ where: { id: s.id }, data: { welcomeStep: step + 1, ...(mail.items?.length ? { lastDigestAt: new Date() } : {}) } });
      if (mail.items?.length) sent++;
    } catch (e) {
      failed++;
      console.error("[newsletter] sequência falhou", s.id, e instanceof Error ? e.message : e);
    }
  }
  return { sent, failed };
}

/** Daily task; each subscriber gets at most one email every 6 days, and only when something new was published. */
export async function sendWeeklyDigest(): Promise<TaskResult> {
  const now = Date.now();
  if (missingMailConfig().length) return { status: "FAILED", summary: `Falta configurar no .env: ${missingMailConfig().join(", ")}.` };
  const seq = await sendWelcomeSequence(now);
  const subs = await prisma.subscriber.findMany({
    where: { status: "CONFIRMED", welcomeStep: { gte: STEP_DAYS.length }, OR: [{ lastDigestAt: null }, { lastDigestAt: { lt: new Date(now - 6 * DAY) } }] },
    orderBy: { confirmedAt: "asc" },
    take: MAX_PER_RUN,
  });
  if (!subs.length)
    return seq.sent || seq.failed
      ? { status: seq.sent ? "SUCCESS" : "FAILED", summary: `Sequência de boas-vindas: ${seq.sent} enviados, ${seq.failed} falhados.` }
      : { status: "SKIPPED", summary: "Nenhum inscrito à espera da newsletter." };
  const products = await prisma.product.findMany({
    where: { status: "PUBLISHED", publishedAt: { gte: new Date(now - 14 * DAY) } },
    orderBy: { publishedAt: "desc" },
    select: { id: true, slug: true, niche: true, title: true, summary: true, bestFor: true, priceLabel: true, imageUrl: true, specsJson: true, prosJson: true, consJson: true, publishedAt: true },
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
        preheader: fresh.map((p) => p.title).join(" · ").slice(0, 140),
        items: fresh.map((p) => ({ title: p.title, text: p.bestFor, image: p.imageUrl, price: p.priceLabel, url: tracked(localePath(locale, `/${nicheSlug(p.niche)}/${p.slug}`), "weekly") })),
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
  const summary = `Newsletter: ${sent} enviadas, ${failed} falhadas, ${nothingNew} sem produtos novos; sequência de boas-vindas: ${seq.sent} enviados (${total} inscritos confirmados).`;
  if ((failed || seq.failed) && !sent && !seq.sent) return { status: "FAILED", summary };
  return sent || seq.sent ? { status: "SUCCESS", summary } : { status: "SKIPPED", summary };
}
