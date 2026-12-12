import { formEncode } from "@/lib/stripe-core";

// Raw HTTPS calls to the Stripe API (form-encoded), no SDK: Checkout Sessions only. The secret key lives in the .env.

export const stripeKey = () => process.env.STRIPE_SECRET_KEY?.trim() ?? "";
export const stripeWebhookSecret = () => process.env.STRIPE_WEBHOOK_SECRET?.trim() ?? "";

export type CheckoutSession = {
  id: string;
  url: string | null;
  payment_status: "paid" | "unpaid" | "no_payment_required";
  payment_intent: string | null;
  amount_total: number | null;
  currency: string | null;
  customer_details: { email: string | null } | null;
  metadata: Record<string, string> | null;
};

async function stripe<T>(method: "GET" | "POST", path: string, params?: Record<string, unknown>): Promise<T> {
  const key = stripeKey();
  if (!key) throw new Error("STRIPE_SECRET_KEY em falta no .env.");
  const res = await fetch(`https://api.stripe.com/v1/${path}`, {
    method,
    headers: { authorization: `Bearer ${key}`, "content-type": "application/x-www-form-urlencoded" },
    body: params ? formEncode(params).toString() : undefined,
    signal: AbortSignal.timeout(15_000),
  });
  const json = (await res.json().catch(() => null)) as (T & { error?: { message?: string } }) | null;
  if (!res.ok || !json) throw new Error(`Stripe ${res.status}: ${json?.error?.message?.slice(0, 200) ?? "sem resposta"}`);
  return json;
}

export const createCheckoutSession = (params: Record<string, unknown>) => stripe<CheckoutSession>("POST", "checkout/sessions", params);
export const getCheckoutSession = (id: string) => stripe<CheckoutSession>("GET", `checkout/sessions/${encodeURIComponent(id)}`);
