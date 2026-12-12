import { prisma } from "@/lib/prisma";
import { verifyStripeSignature } from "@/lib/stripe-core";
import { stripeWebhookSecret, type CheckoutSession } from "@/lib/stripe";
import { recordPaidSession } from "@/lib/license";

// Stripe events: checkout.session.completed / async_payment_succeeded record the order; charge.refunded revokes it.
export async function POST(request: Request) {
  const payload = await request.text();
  if (!verifyStripeSignature(payload, request.headers.get("stripe-signature"), stripeWebhookSecret())) return new Response("bad signature", { status: 400 });
  const event = JSON.parse(payload) as { type: string; data: { object: Record<string, unknown> } };
  const obj = event.data.object;
  try {
    if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
      await recordPaidSession(obj as unknown as CheckoutSession);
    } else if (event.type === "charge.refunded" && obj.refunded === true && typeof obj.payment_intent === "string") {
      const { count } = await prisma.order.updateMany({ where: { paymentIntent: obj.payment_intent }, data: { status: "REFUNDED", updatedAt: new Date() } });
      // Refund seen before its order was recorded: fail so Stripe redelivers it once the order exists.
      if (count === 0) throw new Error("refund for an unknown order");
    }
  } catch (e) {
    console.error("[stripe] evento não gravado", event.type, e instanceof Error ? e.message : e);
    return new Response("retry", { status: 500 }); // Stripe retries for up to 3 days
  }
  return new Response("ok");
}
