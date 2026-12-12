import { getCheckoutSession } from "@/lib/stripe";
import { licenseKey, recordPaidSession } from "@/lib/license";
import { prisma } from "@/lib/prisma";

// After the Stripe redirect: session id -> license key. Reads the session from Stripe if the webhook has not arrived yet.
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const sessionId = String(body?.sessionId ?? "");
  const tool = String(body?.tool ?? "");
  if (!/^cs_(test|live)_[A-Za-z0-9]{10,200}$/.test(sessionId)) return Response.json({ ok: false }, { status: 400 });
  try {
    const order = (await prisma.order.findUnique({ where: { stripeSessionId: sessionId } })) ?? (await recordPaidSession(await getCheckoutSession(sessionId)));
    if (!order || order.tool !== tool || order.status !== "PAID") return Response.json({ ok: false }, { status: 402 });
    return Response.json({ ok: true, key: licenseKey(order) });
  } catch (e) {
    console.error("[license] falhou", e instanceof Error ? e.message : e);
    return Response.json({ ok: false }, { status: 502 });
  }
}
