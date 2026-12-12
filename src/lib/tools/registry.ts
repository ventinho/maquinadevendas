// Our own tools: one entry per micro SaaS. Public copy (names, taglines, features) lives in the i18n dictionaries
// under `tools.<slug>`; this file holds what the server needs (price, limits, launch date, prospecting pitch).
export type ToolDef = {
  slug: string;
  /** Product name, never translated. */
  name: string;
  priceCents: number;
  currency: "usd";
  /** Items the free version keeps; Pro removes the limit. */
  freeLimit: number;
  /** ISO date: the newsletter announces tools launched since a subscriber's last email. */
  launchedOn: string;
  /** English, for the prospecting agent: what the tool does and which businesses use it. */
  pitch: string;
};

export const TOOLS = [
  {
    slug: "shelf-life",
    name: "Shelf Life",
    priceCents: 900,
    currency: "usd",
    freeLimit: 8,
    launchedOn: "2026-12-12",
    pitch:
      "Browser-only tracker of opened cosmetics and skincare: logs the opening date and the period-after-opening (PAO, the open-jar symbol such as 6M or 12M) and lists what expires soon. No account, data stays in the browser. Pro (one-time payment) removes the item limit and adds CSV export and calendar reminders. Fits beauty salons, nail and lash studios, spas and makeup artists that open many products and must bin them on time.",
  },
] as const satisfies readonly ToolDef[];

export type ToolSlug = (typeof TOOLS)[number]["slug"];
export const toolBySlug = (slug: string): ToolDef | undefined => TOOLS.find((t) => t.slug === slug);
export const isToolSlug = (slug: string): slug is ToolSlug => TOOLS.some((t) => t.slug === slug);

/** "$9" / "$9.50": prices are whole or two-decimal USD amounts. */
export const formatPrice = (t: Pick<ToolDef, "priceCents">) =>
  `$${t.priceCents % 100 ? (t.priceCents / 100).toFixed(2) : t.priceCents / 100}`;
