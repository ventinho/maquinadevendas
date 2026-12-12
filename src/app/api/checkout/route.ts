import { SITE_URL } from "@/lib/site";
import { isLocale, localePath, type Locale } from "@/lib/i18n/config";
import { toolBySlug } from "@/lib/tools/registry";
import { createCheckoutSession, stripeKey } from "@/lib/stripe";
import { clientIp, isLimited, recordFailure } from "@/lib/rate-limit";

// Starts a Stripe Checkout for one tool's Pro license; the browser is sent to the returned Stripe URL.
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const tool = toolBySlug(String(body?.tool ?? ""));
  if (!tool) return Response.json({ ok: false }, { status: 400 });
  const locale: Locale = isLocale(String(body?.locale)) ? (String(body?.locale) as Locale) : "en";
  const ipKey = `checkout:${clientIp(request.headers) ?? "unknown"}`;
  if (isLimited(ipKey, 10)) return Response.json({ ok: false }, { status: 429 });
  recordFailure(ipKey, 10 * 60_000);
  if (!stripeKey()) return Response.json({ ok: false }, { status: 503 });

  const page = `${SITE_URL}${localePath(locale, `/tools/${tool.slug}`)}`;
  try {
    const session = await createCheckoutSession({
      mode: "payment",
      line_items: { 0: { quantity: 1, price_data: { currency: tool.currency, unit_amount: tool.priceCents, product_data: { name: `${tool.name} Pro` } } } },
      success_url: `${page}?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: page,
      locale: locale === "pt-br" ? "pt-BR" : locale,
      metadata: { tool: tool.slug, locale },
      payment_intent_data: { metadata: { tool: tool.slug } },
    });
    if (!session.url) throw new Error("sessão sem URL");
    return Response.json({ ok: true, url: session.url });
  } catch (e) {
    console.error("[checkout] falhou", e instanceof Error ? e.message : e);
    return Response.json({ ok: false }, { status: 502 });
  }
}
