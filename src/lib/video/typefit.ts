// Pure helpers (no imports) so node:test can load them. Satori has no text measuring, so we estimate.

// Average glyph width in em for a bold humanist sans; DejaVu Bold is wide (~0.66), so this errs on the safe side.
const EM = 0.66;

/** Lines the text needs at `size` px in a box `width` px wide (greedy word wrap; over-long words split). */
export function linesNeeded(text: string, size: number, width: number): number {
  const perLine = Math.max(1, Math.floor(width / (size * EM)));
  let lines = 1;
  let cur = 0;
  for (const word of text.trim().split(/\s+/).filter(Boolean)) {
    let w = word.length;
    while (w > perLine) {
      if (cur > 0) { lines++; cur = 0; }
      lines += Math.ceil(w / perLine) - 1;
      w = w % perLine || perLine;
    }
    if (cur === 0) cur = w;
    else if (cur + 1 + w <= perLine) cur += 1 + w;
    else { lines++; cur = w; }
  }
  return lines;
}

/** Largest font size in [min, max] (step 4) whose text fits `maxLines`; falls back to `min` (callers also lineClamp). */
export function fitSize(text: string, max: number, min: number, width: number, maxLines: number): number {
  for (let s = max; s > min; s -= 4) if (linesNeeded(text, s, width) <= maxLines) return s;
  return min;
}

/** Up to two initials for the monogram tile. */
export function initials(title: string): string {
  const w = title.split(/[\s\-_/]+/).filter((x) => /[\p{L}\p{N}]/u.test(x));
  return (w.slice(0, 2).map((x) => Array.from(x.replace(/^[^\p{L}\p{N}]+/u, ""))[0] ?? "").join("") || "?").toUpperCase();
}

/** Satori ignores lineClamp, so long strings are cut here (at a word when possible) and end with an ellipsis. */
export function clip(text: string, max: number): string {
  const t = text.trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 1);
  const sp = cut.lastIndexOf(" ");
  return `${(sp > max * 0.6 ? cut.slice(0, sp) : cut).replace(/[\s,;:.\-]+$/, "")}…`;
}
