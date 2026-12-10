// Pure helpers of the Digistore24 scout (no imports, so node:test can load them).

const AFFILIATE_ID = "ventinho175f";

export type Entry = {
  id: string;
  productId: number;
  label: string;
  type: string;
  description: string;
  salesPageUrl: string;
  price: number;
  currency: string;
  commission: number;
  createdAt: string;
  /** The vendor approves affiliates automatically, so "Promote now" works at once. */
  autoAccept: boolean;
  /** Already promoted on this account. */
  approved: boolean;
};

// Never fit the two niches or the site's rules (no supplements, money-making, medical promises).
const REJECT_TYPE = /supplement|physical|book \(printed\)/i;
export const REJECT_TEXT =
  /\b(capsule|pill|gumm(y|ies)|drops?|supplement|forex|crypto|bitcoin|trading|tradingview|ctrader|indicator|betting|casino|lottery|adult|dating|seduc|plr|make money|income|cure[sd]?|diabetes|blood sugar|tinnitus|prostate|weight loss|lose \d+)\b/i;
export const CLAIMS = /\b(cures?|treats?|reverses?|prevents? (disease|cancer|diabetes)|clinically proven|lose \d+ ?(lbs|pounds|kg)|guaranteed income|make \$\d)/i;

// Below this (listing currency, USD/EUR) the commission is a few cents: not worth a page on the site.
export const MIN_PRICE = 10;

/** Pure pre-filter, before any API spend. */
export function preFilter(e: Entry): boolean {
  if (!/^https:\/\//.test(e.salesPageUrl ?? "")) return false;
  if (!(e.price >= MIN_PRICE)) return false;
  if (!e.autoAccept && !e.approved) return false; // a vendor who approves by hand could leave a live page without a working link

  if (REJECT_TYPE.test(e.type ?? "")) return false;
  return !REJECT_TEXT.test(`${e.label} ${e.description}`);
}

export const promoLink = (productId: number) => `https://www.checkout-ds24.com/redir/${productId}/${AFFILIATE_ID}/{product_id}`;

