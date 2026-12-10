/** Free interactive tools at /tools/<slug>; the proxy 404s any other slug. */
export const TOOLS = ["saas-cost-calculator", "skincare-layering-checker"] as const;
export type ToolSlug = (typeof TOOLS)[number];
export const isToolSlug = (s: string): s is ToolSlug => (TOOLS as readonly string[]).includes(s);
