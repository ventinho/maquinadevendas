/** Product search over the published catalogue, matched in memory (the catalogue is small). */

export type Searchable = { title: string; bestFor: string; summary: string };

export const SEARCH_MIN = 2;
export const SEARCH_MAX = 60;
export const SEARCH_LIMIT = 8;

/** Lower case, accents stripped, so "creme" finds "crème". */
export const normalize = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** Every word of the query must appear; title hits rank first, then title prefix, then the rest in catalogue order. */
export function searchProducts<T extends Searchable>(products: T[], query: string, limit = SEARCH_LIMIT): T[] {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const scored: { p: T; score: number; i: number }[] = [];
  products.forEach((p, i) => {
    const title = normalize(p.title);
    const all = `${title} ${normalize(p.bestFor)} ${normalize(p.summary)}`;
    if (!words.every((w) => all.includes(w))) return;
    const inTitle = words.filter((w) => title.includes(w)).length;
    scored.push({ p, i, score: inTitle * 2 + (title.startsWith(words[0]) ? 1 : 0) });
  });
  return scored.sort((a, b) => b.score - a.score || a.i - b.i).slice(0, limit).map((s) => s.p);
}
