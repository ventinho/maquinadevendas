// Pure helpers (no imports) so the proxy, the pages, the sitemap and node:test can share them.

const SEP = "-vs-";

/** Canonical slug of a comparison: the two product slugs in alphabetical order, so A-vs-B and B-vs-A are one URL. */
export const pairSlug = (a: string, b: string) => (a < b ? `${a}${SEP}${b}` : `${b}${SEP}${a}`);

/**
 * Every way "x-vs-y-vs-z" can split into two canonical slugs (slugs may themselves contain "-vs-").
 * Only alphabetical order is accepted, so a reversed pair is never a second URL for the same page.
 */
export function parsePair(pair: string): [string, string][] {
  const out: [string, string][] = [];
  for (let i = pair.indexOf(SEP); i !== -1; i = pair.indexOf(SEP, i + 1)) {
    const a = pair.slice(0, i);
    const b = pair.slice(i + SEP.length);
    if (a && b && a < b) out.push([a, b]);
  }
  return out;
}
