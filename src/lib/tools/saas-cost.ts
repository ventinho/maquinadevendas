export type Line = { price: number; pricing: "seat" | "flat"; billing: "monthly" | "annual" };

const num = (n: number) => (Number.isFinite(n) && n > 0 ? n : 0);

/** `price` is the list price per month when billed monthly; annual billing takes `discountPct` off it. */
export function saasCost(lines: Line[], team: number, discountPct: number) {
  const seats = Math.max(1, Math.floor(num(team)));
  const factor = 1 - Math.min(100, num(discountPct)) / 100;
  let list = 0;
  let monthly = 0;
  for (const l of lines) {
    const full = num(l.price) * (l.pricing === "seat" ? seats : 1);
    list += full;
    monthly += l.billing === "annual" ? full * factor : full;
  }
  return { monthly, annual: monthly * 12, perSeat: monthly / seats, saving: (list - monthly) * 12 };
}
