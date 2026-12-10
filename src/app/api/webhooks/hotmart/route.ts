import { NextResponse } from "next/server";
import { isPlaceholder, safeEqual } from "@/lib/auth";
import { recordConversion } from "@/lib/conversions";
import { parseHotmart } from "@/lib/hotmart";
import { toUsd } from "@/lib/postback";
import { ecbRates } from "@/lib/fx";

/** Webhook 2.0.0 da Hotmart: https://plainspecx.com/api/webhooks/hotmart, autenticado pelo hottok da conta (HOTMART_HOTTOK). */
export async function POST(request: Request) {
  const hottok = process.env.HOTMART_HOTTOK;
  const sent = request.headers.get("x-hotmart-hottok");
  if (!hottok || hottok.length < 16 || isPlaceholder(hottok) || !sent || !safeEqual(sent, hottok)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }
  const h = parseHotmart(body);
  if (h.kind === "error") return NextResponse.json({ error: h.error }, { status: 400 });
  if (h.kind === "ignored") return NextResponse.json({ ok: true, ignored: h.reason }, { status: 200 });
  // BRL, EUR… passam a USD com a taxa de referência do BCE; o valor original fica no rawPayload.
  const commissionUsd = toUsd(h.amount, h.currency, h.currency === "USD" ? {} : ((await ecbRates()) ?? {}));
  if (commissionUsd === null) return NextResponse.json({ error: "currency_unavailable" }, { status: 503 });
  return recordConversion({ ...h.conversion, commissionUsd }, { ...h.raw, converted_usd: String(commissionUsd) });
}
