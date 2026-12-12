import { prisma } from "@/lib/prisma";
import { hashIp } from "@/lib/rate-limit";
import { isLocale } from "@/lib/i18n/config";
import { EMAIL, sendConfirmation } from "@/lib/newsletter";
import { isBlocked } from "@/lib/outreach/send";

// Newsletter sign-up (double opt-in). Always answers the same way, so it never reveals whether an address is listed.
const HOUR = 3_600_000;
const ok = () => Response.json({ ok: true });

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return Response.json({ ok: false }, { status: 400 });
  if (body.website) return ok(); // honeypot: bots fill every field
  const email = String(body.email ?? "").trim().toLowerCase();
  if (email.length > 254 || !EMAIL.test(email)) return Response.json({ ok: false }, { status: 400 });
  const locale = isLocale(String(body.locale)) ? String(body.locale) : "en";
  const source = String(body.source ?? "").slice(0, 200).replace(/[^\w/-]/g, "") || null;

  const since = new Date(Date.now() - HOUR);
  const ipHash = hashIp(request.headers);
  const [fromIp, lastHour] = await Promise.all([
    ipHash ? prisma.subscriber.count({ where: { ipHash, createdAt: { gte: since } } }) : 0,
    prisma.subscriber.count({ where: { confirmSentAt: { gte: since } } }),
  ]);
  if (fromIp >= 5 || lastHour >= 100) return Response.json({ ok: false }, { status: 429 });

  if (await isBlocked(email)) return ok(); // asked never to be contacted: not even a confirmation email
  const row = await prisma.subscriber.findUnique({ where: { email } });
  if (row?.status === "CONFIRMED") return ok();
  if (row?.confirmSentAt && row.confirmSentAt.getTime() > Date.now() - 10 * 60_000) return ok(); // no resend storms
  const sub = row
    ? await prisma.subscriber.update({ where: { email }, data: { status: "PENDING", locale, confirmSentAt: new Date() } })
    : await prisma.subscriber.create({ data: { email, locale, source, ipHash, confirmSentAt: new Date() } });
  try {
    await sendConfirmation(sub);
  } catch (e) {
    console.error("[subscribe] confirmação não enviada", sub.id, e instanceof Error ? e.message : e);
    await prisma.subscriber.update({ where: { id: sub.id }, data: { confirmSentAt: null } });
    return Response.json({ ok: false }, { status: 503 });
  }
  return ok();
}
