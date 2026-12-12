import { orderForKey } from "@/lib/license";
import { clientIp, isLimited, recordFailure } from "@/lib/rate-limit";

// Is this key still a paid license for this tool? (Refunds revoke it.)
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const key = String(body?.key ?? "").slice(0, 100);
  const tool = String(body?.tool ?? "").slice(0, 60);
  const ipKey = `license-check:${clientIp(request.headers) ?? "unknown"}`;
  if (isLimited(ipKey, 30)) return Response.json({ ok: false }, { status: 429 });
  const valid = !!(await orderForKey(key, tool));
  if (!valid) recordFailure(ipKey, 10 * 60_000);
  return Response.json({ ok: true, valid });
}
