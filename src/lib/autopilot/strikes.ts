// Pure: counts the UTC days in a row a product looked gone (node:test loads it).
export type Strikes = Record<string, { n: number; day: string }>;
export const DAYS_TO_RETIRE = 3;

/** One strike per product per UTC day while it looks gone; any day it looks fine clears it. */
export function nextStrikes(prev: Strikes, gone: string[], fine: string[], day: string): { strikes: Strikes; due: string[] } {
  const strikes: Strikes = { ...prev };
  for (const id of fine) delete strikes[id];
  for (const id of gone) {
    const s = strikes[id];
    if (!s) strikes[id] = { n: 1, day };
    else if (s.day !== day) {
      // A skipped day (scout did not run or the session was closed) is not "in a row": start again.
      const yesterday = new Date(Date.parse(day) - 86_400_000).toISOString().slice(0, 10);
      strikes[id] = { n: s.day === yesterday ? s.n + 1 : 1, day };
    }
  }
  return { strikes, due: gone.filter((id) => strikes[id].n >= DAYS_TO_RETIRE) };
}
