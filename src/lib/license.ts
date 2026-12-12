import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { safeEqual, signFor } from "@/lib/auth";
import { isLocale } from "@/lib/i18n/config";
import { toolBySlug } from "@/lib/tools/registry";
import type { CheckoutSession } from "@/lib/stripe";

// License key = "<order id>.<HMAC>": the browser keeps it; the server checks the signature and that the order is still PAID.

const sig = (orderId: string, tool: string) => signFor("license", `${orderId}|${tool}`).slice(0, 24);
export const licenseKey = (o: { id: string; tool: string }) => `${o.id}.${sig(o.id, o.tool)}`;

/** The PAID order behind a key for this tool, or null (bad signature, other tool, refunded). */
export async function orderForKey(key: string, tool: string) {
  const [id, s] = key.trim().split(".");
  if (!id || !s || id.length > 40 || !safeEqual(s, sig(id, tool))) return null;
  const order = await prisma.order.findUnique({ where: { id } });
  return order && order.tool === tool && order.status === "PAID" ? order : null;
}

/** Records a paid Checkout Session once (webhook and redirect may both arrive). Returns the order, or null if unpaid. */
export async function recordPaidSession(s: CheckoutSession) {
  const tool = s.metadata?.tool ?? "";
  if (s.payment_status !== "paid" || !toolBySlug(tool)) return null;
  const existing = await prisma.order.findUnique({ where: { stripeSessionId: s.id } });
  if (existing) return existing;
  const email = s.customer_details?.email?.trim().toLowerCase().slice(0, 254) ?? "";
  const data = {
    tool,
    stripeSessionId: s.id,
    paymentIntent: s.payment_intent,
    email,
    amountCents: s.amount_total ?? 0,
    currency: s.currency ?? "usd",
    locale: isLocale(s.metadata?.locale ?? "") ? s.metadata!.locale : "en",
  };
  try {
    return await prisma.order.create({ data });
  } catch (e) {
    // Webhook and redirect raced: the other one created it.
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") return prisma.order.findUnique({ where: { stripeSessionId: s.id } });
    throw e;
  }
}
