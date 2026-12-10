import { prisma } from "@/lib/prisma";
import { isUnsubscribeSignature } from "@/lib/outreach/send";

// Opt-out for outreach emails. GET shows a confirm button (link scanners prefetch GETs and must not unsubscribe anyone);
// POST unsubscribes: the form button, or the mail client's RFC 8058 one-click request.

const html = (body: string, status = 200) =>
  new Response(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Email preferences</title></head><body style="font-family:system-ui,sans-serif;max-width:32rem;margin:4rem auto;padding:0 1rem;line-height:1.5">${body}</body></html>`,
    { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } },
  );

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function params(url: URL, form?: FormData) {
  const e = String(form?.get("e") ?? url.searchParams.get("e") ?? "").trim().toLowerCase();
  const s = String(form?.get("s") ?? url.searchParams.get("s") ?? "");
  return e.length <= 254 && s.length <= 100 && isUnsubscribeSignature(e, s) ? { e, s } : null;
}

export async function GET(request: Request) {
  const p = params(new URL(request.url));
  if (!p) return html("<p>This link is not valid.</p>", 400);
  return html(
    `<h1 style="font-size:1.4rem">Stop these emails?</h1><p>${esc(p.e)} will not receive further emails from this site.</p><form method="post"><input type="hidden" name="e" value="${esc(p.e)}"><input type="hidden" name="s" value="${esc(p.s)}"><button type="submit" style="padding:.6rem 1.2rem;font-size:1rem">Unsubscribe</button></form>`,
  );
}

export async function POST(request: Request) {
  const form = await request.formData().catch(() => undefined);
  const p = params(new URL(request.url), form);
  if (!p) return html("<p>This link is not valid.</p>", 400);
  await prisma.doNotContact.upsert({ where: { value: p.e }, create: { value: p.e, reason: "opt-out pelo link do email" }, update: {} });
  await prisma.lead.updateMany({ where: { email: p.e }, data: { status: "OPTED_OUT" } });
  await prisma.subscriber.updateMany({ where: { email: p.e }, data: { status: "UNSUBSCRIBED" } });
  await prisma.outreachEmail.updateMany({ where: { toEmail: p.e, status: { in: ["DRAFT", "FAILED"] } }, data: { status: "REJECTED", errorMessage: "Pediu para não ser contactado." } });
  return html("<h1 style=\"font-size:1.4rem\">Unsubscribed</h1><p>No further emails will be sent to this address.</p>");
}
