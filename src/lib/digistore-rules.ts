export const str = (v: unknown) => (typeof v === "string" || typeof v === "number" ? String(v) : "");

/** Rules that need no model: language, supplements and categories outside both niches. */
export function hardReject(e: Record<string, unknown>): string | null {
  const lang = str(e.language).toLowerCase();
  if (lang && !/^en|english/.test(lang)) return "não é em inglês";
  const text = `${str(e.product_category)} ${str(e.category)} ${str(e.headline)} ${str(e.name)}`.toLowerCase();
  if (/supplement|nutraceutical|capsule|gummies|pills?\b|tablets?\b/.test(text)) return "suplemento";
  if (/trading|forex|crypto|bitcoin|tradingview|ctrader|casino|betting|gambl|adult|erotic|dating/.test(text)) return "fora dos nichos";
  return null;
}

