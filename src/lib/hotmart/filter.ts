// Pure helpers of the Hotmart scout (node:test loads them).
import { MIN_PRICE, REJECT_TEXT } from "../digistore/filter.ts";

export type HmEntry = {
  ucode: string;
  producer: string;
  name: string;
  image: string;
  price: number;
  currency: string;
  format: string;
  /** Open affiliation: anyone joins with one click (search `affiliation.type` 0). */
  open: boolean;
  commission: number;
};

/* eslint-disable @typescript-eslint/no-explicit-any -- marketplace JSON is untyped */
/** Entries of the captured `/market/.../search` response bodies, deduplicated by product. */
export function parseSearch(bodies: string[]): HmEntry[] {
  const out = new Map<string, HmEntry>();
  for (const body of bodies) {
    let items: any[] = [];
    try {
      items = JSON.parse(body).content ?? [];
    } catch {
      continue;
    }
    for (const i of items) {
      const p = i?.product;
      if (!p?.ucode || !i?.producer?.ucode) continue;
      out.set(p.ucode, {
        ucode: p.ucode,
        producer: i.producer.ucode,
        name: String(p.name ?? ""),
        image: String(p.image ?? ""),
        price: Number(p.price?.value ?? 0),
        currency: String(p.price?.currency ?? ""),
        format: String(p.format ?? ""),
        open: i.affiliation?.type === 0,
        commission: Number(i.affiliation?.commission?.percentage ?? 0),
      });
    }
  }
  return [...out.values()];
}

/** Pure pre-filter before any API spend; `priceUsd` is the price converted with the ECB rates. */
export function preFilter(e: HmEntry, priceUsd: number | null): boolean {
  if (!e.open || e.commission < 10) return false;
  if (!(priceUsd !== null && priceUsd >= MIN_PRICE)) return false;
  if (/physical/i.test(e.format)) return false;
  return !REJECT_TEXT.test(e.name);
}

const HOTLINK = /^https:\/\/go\.hotmart\.com\/[A-Za-z0-9]+(\?[^\s"]*)?$/;

/** Hotmart affiliate link (hotlink) of product `ucode` in API response bodies: a field whose whole value is a
 * go.hotmart.com link, in an object that names the product itself (own field or product.ucode). Links inside free text (descriptions) never count. */
export function findHotlink(bodies: string[], ucode: string): string | null {
  const walk = (v: any): string | null => {
    if (!v || typeof v !== "object") return null;
    const fields = Object.values(v);
    const own = fields.find((x): x is string => typeof x === "string" && HOTLINK.test(x));
    if (own && (fields.includes(ucode) || v.product?.ucode === ucode)) return own.split("?")[0];
    for (const x of fields) {
      const found = walk(x);
      if (found) return found;
    }
    return null;
  };
  for (const body of bodies) {
    try {
      const found = walk(JSON.parse(body));
      if (found) return found;
    } catch {}
  }
  return null;
}
