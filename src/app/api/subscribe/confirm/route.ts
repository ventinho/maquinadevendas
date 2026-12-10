import { prisma } from "@/lib/prisma";
import { BRAND, SITE_URL } from "@/lib/site";
import { getMessages } from "@/lib/i18n/messages";
import { fmt } from "@/lib/i18n/format";
import { DEFAULT_LOCALE, isLocale, localePath, type Locale } from "@/lib/i18n/config";
import { isConfirmSignature, sendWelcome } from "@/lib/newsletter";

// GET shows a confirm button (link scanners prefetch GETs and must not subscribe anyone); POST confirms.

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const page = (locale: Locale, body: string, status = 200) =>
  new Response(
    `<!doctype html><html lang="${locale}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${esc(BRAND)}</title></head><body style="font-family:system-ui,sans-serif;max-width:32rem;margin:4rem auto;padding:0 1rem;line-height:1.5;color:#1d1530">${body}<p style="margin-top:2rem"><a href="${esc(SITE_URL + localePath(locale, "/"))}" style="color:#6d28d9">${esc(BRAND)}</a></p></body></html>`,
    { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } },
  );

async function read(url: URL, form?: FormData) {
  const e = String(form?.get("e") ?? url.searchParams.get("e") ?? "").trim().toLowerCase();
  const s = String(form?.get("s") ?? url.searchParams.get("s") ?? "");
  const found = e.length <= 254 && s.length <= 100 ? await prisma.subscriber.findUnique({ where: { email: e } }) : null;
  const row = found && found.status !== "UNSUBSCRIBED" && isConfirmSignature(e, found.confirmSentAt, s) ? found : null;
  const locale: Locale = row && isLocale(row.locale) ? row.locale : DEFAULT_LOCALE;
  return { e, s, row, locale, t: getMessages(locale).newsletter };
}

export async function GET(request: Request) {
  const { e, s, row, locale, t } = await read(new URL(request.url));
  if (!row) return page(locale, `<p>${esc(t.invalidLink)}</p>`, 400);
  if (row.status === "CONFIRMED") return page(locale, `<h1 style="font-size:1.4rem">${esc(t.confirmedTitle)}</h1><p>${esc(t.confirmedText)}</p>`);
  return page(
    locale,
    `<h1 style="font-size:1.4rem">${esc(fmt(t.pageConfirm, { email: e }))}</h1><form method="post"><input type="hidden" name="e" value="${esc(e)}"><input type="hidden" name="s" value="${esc(s)}"><button type="submit" style="padding:.6rem 1.2rem;font-size:1rem;background:#7c3aed;color:#fff;border:0;border-radius:8px">${esc(t.confirmButton)}</button></form>`,
  );
}

export async function POST(request: Request) {
  const form = await request.formData().catch(() => undefined);
  const { row, locale, t } = await read(new URL(request.url), form);
  if (!row) return page(locale, `<p>${esc(t.invalidLink)}</p>`, 400);
  const { count } = await prisma.subscriber.updateMany({ where: { id: row.id, status: { not: "CONFIRMED" } }, data: { status: "CONFIRMED", confirmedAt: new Date() } });
  if (count) await sendWelcome(row).catch((err) => console.error("[subscribe] boas-vindas não enviadas", row.id, err instanceof Error ? err.message : err));
  return page(locale, `<h1 style="font-size:1.4rem">${esc(t.confirmedTitle)}</h1><p>${esc(t.confirmedText)}</p>`);
}
