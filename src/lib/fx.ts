import { prisma } from "@/lib/prisma";
import { parseEcbRates } from "@/lib/postback";

const ECB_URL = "https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml";
const KEY = "fx:ecb";
const MAX_AGE_MS = 6 * 60 * 60 * 1000;
let memo: { at: number; rates: Record<string, number> } | null = null;

/**
 * Taxas do BCE (base EUR), em memória por 6 h e guardadas em AppState: se o BCE falhar,
 * usa as últimas guardadas em vez de perder a venda. null só se nunca houve taxas.
 */
export async function ecbRates(): Promise<Record<string, number> | null> {
  if (memo && Date.now() - memo.at < MAX_AGE_MS) return memo.rates;
  try {
    const res = await fetch(ECB_URL, { signal: AbortSignal.timeout(8000) });
    const rates = res.ok ? parseEcbRates(await res.text()) : {};
    if (rates.USD) {
      memo = { at: Date.now(), rates };
      const value = JSON.stringify(rates);
      await prisma.appState.upsert({ where: { key: KEY }, create: { key: KEY, value }, update: { value } });
      return rates;
    }
    console.error("fx: resposta do BCE sem taxa USD", res.status);
  } catch (err) {
    console.error("fx: falha ao obter taxas do BCE", err);
  }
  const row = await prisma.appState.findUnique({ where: { key: KEY }, select: { value: true } });
  return row ? (JSON.parse(row.value) as Record<string, number>) : null;
}
