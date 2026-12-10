const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** Comparison pages live at /<niche>/compare/<a>-vs-<b>, slugs in alphabetical order, so each pair has one URL. */
export const pairSlug = (a: string, b: string) => (a < b ? `${a}-vs-${b}` : `${b}-vs-${a}`);

/** The two product slugs of a comparison URL, or null when it is not the one canonical form. */
export function parsePair(pair: string): [string, string] | null {
  const parts = pair.split("-vs-");
  if (parts.length !== 2) return null;
  const [a, b] = parts;
  return SLUG.test(a) && SLUG.test(b) && a < b ? [a, b] : null;
}
