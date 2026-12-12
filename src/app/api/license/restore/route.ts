import { prisma } from "@/lib/prisma";
import { EMAIL } from "@/lib/newsletter";
import { BRAND, SITE_URL } from "@/lib/site";
import { getMessages } from "@/lib/i18n/messages";
import { fmt } from "@/lib/i18n/format";
import { isLocale, localePath, type Locale } from "@/lib/i18n/config";
import { toolBySlug } from "@/lib/tools/registry";
import { licenseKey } from "@/lib/license";
import { missingMailConfig, smtpTransport } from "@/lib/outreach/send";
import { clientIp, isLimited, recordFailure } from "@/lib/rate-limit";

// Emails the unlock link to the checkout address. Same answer whether or not a purchase exists.
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const email = String(body?.email ?? "").trim().toLowerCase();
  const tool = toolBySlug(String(body?.tool ?? ""));
  const locale: Locale = isLocale(String(body?.locale)) ? (String(body?.locale) as Locale) : "en";
  if (!tool || email.length > 254 || !EMAIL.test(email)) return Response.json({ ok: false }, { status: 400 });
  const ipKey = `restore:${clientIp(request.headers) ?? "unknown"}`;
  const mailKey = `restore:${email}`;
  if (isLimited(ipKey, 5) || isLimited(mailKey, 3)) return Response.json({ ok: false }, { status: 429 });
  recordFailure(ipKey, 60 * 60_000);
  recordFailure(mailKey, 60 * 60_000);

  const order = await prisma.order.findFirst({ where: { email, tool: tool.slug, status: "PAID" }, orderBy: { createdAt: "desc" } });
  if (order && !missingMailConfig().length) {
    const t = getMessages(locale).tool;
    const key = licenseKey(order);
    // Fragment, not query: the key never reaches server logs.
    const link = `${SITE_URL}${localePath(locale, `/tools/${tool.slug}`)}#key=${key}`;
    const text = [fmt(t.restoreBody, { tool: tool.name }), link, "", fmt(t.restoreKeyLine, { key }), "", t.restoreIgnore, "", `${BRAND} · ${SITE_URL}`].join("\n");
    await smtpTransport()
      .sendMail({ from: process.env.OUTREACH_FROM, to: { name: "", address: email }, subject: fmt(t.restoreSubject, { tool: tool.name }), text })
      .catch((e) => console.error("[restore] email não enviado", order.id, e instanceof Error ? e.message : e));
  }
  return Response.json({ ok: true });
}
