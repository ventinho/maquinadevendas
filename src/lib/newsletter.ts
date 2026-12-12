import { prisma } from "@/lib/prisma";
import { safeEqual, signFor } from "@/lib/auth";
import { BRAND, SITE_URL } from "@/lib/site";
import { TOOLS, type ToolDef } from "@/lib/tools/registry";
import { getMessages, type Messages } from "@/lib/i18n/messages";
import { fmt } from "@/lib/i18n/format";
import { DEFAULT_LOCALE, isLocale, localePath, type Locale } from "@/lib/i18n/config";
import { isBlocked, missingMailConfig, smtpTransport, unsubscribeHeaders, unsubscribeUrl } from "@/lib/outreach/send";
import type { TaskResult } from "@/lib/autopilot/tasks";

// New-tool newsletter with double opt-in. Content comes only from the tool registry (no AI): the tools launched since
// the subscriber's last email, with their localized tagline and a link to the tool page.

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
  const foot = [fmt(t.footerWhy, { brand: BRAND }), postal].filter(Boolean);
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

const toolItem = (locale: Locale, tool: ToolDef, campaign: string): Item => ({
  title: tool.name,
  text: getMessages(locale).tools[tool.slug as keyof Messages["tools"]]?.tagline,
  url: tracked(localePath(locale, `/tools/${tool.slug}`), campaign),
  cta: getMessages(locale).newsletter.open,
});

export async function sendWelcome(s: { email: string; locale: string }) {
  const locale = localeOf(s.locale);
  const t = getMessages(locale).newsletter;
  await send(s.email, locale, fmt(t.welcomeSubject, { brand: BRAND }), {
    heading: fmt(t.welcomeSubject, { brand: BRAND }),
    intro: fmt(t.welcomeText, { brand: BRAND }),
    items: TOOLS.map((tool) => toolItem(locale, tool, "welcome")),
    list: true,
  });
}

/** Daily task: announces tools launched since each subscriber's last email (or confirmation), at most once every 6 days. */
export async function sendToolNews(): Promise<TaskResult> {
  const now = Date.now();
  if (missingMailConfig().length) return { status: "FAILED", summary: `Falta configurar no .env: ${missingMailConfig().join(", ")}.` };
  const subs = await prisma.subscriber.findMany({
    where: { status: "CONFIRMED", OR: [{ lastDigestAt: null }, { lastDigestAt: { lt: new Date(now - 6 * DAY) } }] },
    orderBy: { confirmedAt: "asc" },
    take: MAX_PER_RUN,
  });
  let sent = 0;
  let failed = 0;
  for (const s of subs) {
    const since = (s.lastDigestAt ?? s.confirmedAt ?? new Date(now)).getTime();
    const fresh = TOOLS.filter((tool) => Date.parse(tool.launchedOn) > since);
    if (!fresh.length) continue;
    if (await isBlocked(s.email)) {
      await prisma.subscriber.update({ where: { id: s.id }, data: { status: "UNSUBSCRIBED" } });
      continue;
    }
    const locale = localeOf(s.locale);
    const t = getMessages(locale).newsletter;
    try {
      await send(s.email, locale, fmt(t.newsSubject, { brand: BRAND }), {
        heading: fmt(t.newsSubject, { brand: BRAND }),
        intro: t.newsText,
        preheader: fresh.map((tool) => tool.name).join(" · "),
        items: fresh.map((tool) => toolItem(locale, tool, "news")),
        list: true,
      });
      await prisma.subscriber.update({ where: { id: s.id }, data: { lastDigestAt: new Date() } });
      sent++;
    } catch (e) {
      failed++;
      console.error("[newsletter] envio falhou", s.id, e instanceof Error ? e.message : e);
    }
  }
  const summary = `Newsletter: ${sent} enviadas, ${failed} falhadas (${subs.length} inscritos verificados).`;
  if (failed && !sent) return { status: "FAILED", summary };
  return sent ? { status: "SUCCESS", summary } : { status: "SKIPPED", summary: "Nenhuma ferramenta nova para anunciar." };
}
