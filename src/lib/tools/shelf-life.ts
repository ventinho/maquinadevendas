// Shelf Life: pure date logic (no React, no Next) so node:test can load it. Dates are local calendar days "YYYY-MM-DD".

export const CATEGORIES = ["skincare", "suncare", "makeup", "hair", "fragrance", "other"] as const;
export type Category = (typeof CATEGORIES)[number];
export const PAO_MONTHS = [3, 6, 9, 12, 18, 24, 36] as const;

export type Item = { id: string; name: string; category: Category; opened: string; pao: number; packExpiry?: string };
export type Status = "ok" | "soon" | "expired";

const DAY = 86_400_000;
const parse = (d: string) => {
  const [y, m, day] = d.split("-").map(Number);
  return Date.UTC(y, m - 1, day);
};
const iso = (t: number) => new Date(t).toISOString().slice(0, 10);
export const isDay = (d: unknown): d is string => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(parse(d));

/** Opening date + PAO months (clamped to the month's last day, so 31 Jan + 1 month = 28/29 Feb), or the pack date if earlier. */
export function expiryOf(item: Pick<Item, "opened" | "pao" | "packExpiry">): string {
  const [y, m, d] = item.opened.split("-").map(Number);
  const target = new Date(Date.UTC(y, m - 1 + item.pao, 1));
  const last = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  const byPao = iso(Date.UTC(target.getUTCFullYear(), target.getUTCMonth(), Math.min(d, last)));
  return item.packExpiry && isDay(item.packExpiry) && item.packExpiry < byPao ? item.packExpiry : byPao;
}

export const daysLeft = (expiry: string, today: string) => Math.round((parse(expiry) - parse(today)) / DAY);
export const statusOf = (days: number): Status => (days < 0 ? "expired" : days <= 30 ? "soon" : "ok");

/** Soonest first. */
export const sortItems = (items: Item[]) => [...items].sort((a, b) => expiryOf(a).localeCompare(expiryOf(b)) || a.name.localeCompare(b.name));

/** Keeps only well-formed rows from storage (it can be edited by hand or by another version). */
export function cleanItems(raw: unknown): Item[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((r) => {
    if (!r || typeof r !== "object") return [];
    const o = r as Record<string, unknown>;
    const name = typeof o.name === "string" ? o.name.trim().slice(0, 80) : "";
    const category = CATEGORIES.includes(o.category as Category) ? (o.category as Category) : "other";
    const pao = Number(o.pao);
    if (!name || !isDay(o.opened) || !Number.isInteger(pao) || pao < 1 || pao > 120) return [];
    return [{ id: typeof o.id === "string" ? o.id.slice(0, 40) : crypto.randomUUID(), name, category, opened: o.opened, pao, ...(isDay(o.packExpiry) ? { packExpiry: o.packExpiry } : {}) }];
  });
}

const csvCell = (v: string) => (/[",\n\r]/.test(v) || /^[=+\-@]/.test(v) ? `"${(/^[=+\-@]/.test(v) ? "'" : "") + v.replace(/"/g, '""')}"` : v);
export function toCsv(items: Item[]): string {
  const rows = [["name", "category", "opened", "pao_months", "pack_expiry", "use_by"], ...sortItems(items).map((i) => [i.name, i.category, i.opened, String(i.pao), i.packExpiry ?? "", expiryOf(i)])];
  return rows.map((r) => r.map(csvCell).join(",")).join("\r\n") + "\r\n";
}

const icsText = (v: string) => v.replace(/[\\;,]/g, (c) => `\\${c}`).replace(/\r?\n/g, "\\n");
/** One all-day event per product on its use-by date, with a reminder 7 days before. */
export function toIcs(items: Item[], title: (name: string) => string, now = new Date()): string {
  const stamp = now.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const events = items.map((i) => {
    const day = expiryOf(i).replace(/-/g, "");
    const next = iso(parse(expiryOf(i)) + DAY).replace(/-/g, "");
    return ["BEGIN:VEVENT", `UID:${i.id}@shelf-life`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${day}`, `DTEND;VALUE=DATE:${next}`, `SUMMARY:${icsText(title(i.name))}`, "BEGIN:VALARM", "TRIGGER:-P7D", "ACTION:DISPLAY", `DESCRIPTION:${icsText(title(i.name))}`, "END:VALARM", "END:VEVENT"].join("\r\n");
  });
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Plainspecx//Shelf Life//EN", "CALSCALE:GREGORIAN", ...events, "END:VCALENDAR", ""].join("\r\n");
}
