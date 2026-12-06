// shortcut: in-memory counters, valid for the single `web` container; move to Postgres/Redis if web is ever scaled out.
const buckets = new Map<string, { count: number; resetAt: number }>();

export const LOGIN_LIMITS = { perKey: 5, windowMs: 15 * 60_000 } as const;

/**
 * Client IP as seen by our reverse proxy. Caddy/Nginx append the real peer address as the LAST
 * X-Forwarded-For entry; earlier entries come from the client and can be forged.
 */
export function clientIp(headers: Headers): string | null {
  const last = headers.get("x-forwarded-for")?.split(",").at(-1)?.trim();
  return last || headers.get("x-real-ip") || null;
}

function current(key: string, now: number) {
  const b = buckets.get(key);
  if (!b || b.resetAt <= now) return undefined;
  return b;
}

export function isLimited(key: string, limit: number, now = Date.now()): boolean {
  return (current(key, now)?.count ?? 0) >= limit;
}

export function recordFailure(key: string, windowMs: number, now = Date.now()): void {
  if (buckets.size > 10_000) for (const [k, b] of buckets) if (b.resetAt <= now) buckets.delete(k);
  const b = current(key, now);
  if (b) b.count++;
  else buckets.set(key, { count: 1, resetAt: now + windowMs });
}

export function clearFailures(key: string): void {
  buckets.delete(key);
}
