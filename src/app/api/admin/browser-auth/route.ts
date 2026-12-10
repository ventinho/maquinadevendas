import { type NextRequest } from "next/server";
import { isAdminRequest } from "@/lib/admin-session";

// Caddy forward_auth for /admin/browser/* (noVNC of the Digistore24 browser): 204 only with a live admin session.
export async function GET(request: NextRequest) {
  return new Response(null, { status: (await isAdminRequest(request)) ? 204 : 401, headers: { "cache-control": "no-store" } });
}
