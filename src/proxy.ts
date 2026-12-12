import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_COOKIE, DEVICE_COOKIE } from "@/lib/auth";
import { getAdminSession } from "@/lib/admin-session";
import { adminExists } from "@/lib/admin-auth";
import { DEFAULT_LOCALE, splitLocale } from "@/lib/i18n/config";
import { isToolSlug } from "@/lib/tools/registry";

// Any path that matches no route (4 segments: deeper than any real page); Next answers with a real 404.
const NOT_FOUND = "/_404/not/found/x";
// Every single-segment public page.
const TOP_LEVEL = new Set(["terms", "cookie-policy", "tools"]);

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname.startsWith("/admin") || pathname.startsWith("/api/admin")) return guardAdmin(request, pathname);

  const url = request.nextUrl.clone();
  // /en is only the internal home of the English pages: the public English URL has no prefix.
  if (pathname === "/en" || pathname.startsWith("/en/")) {
    url.pathname = pathname.slice(3) || "/";
    return NextResponse.redirect(url, 308);
  }
  const { locale, path } = splitLocale(pathname);
  // Unknown pages stream notFound() inside Suspense (HTTP 200), so the status is decided here.
  if (!pageExists(path)) return NextResponse.rewrite(new URL(NOT_FOUND, request.url));
  if (locale !== DEFAULT_LOCALE) return NextResponse.next();
  url.pathname = path === "/" ? "/en" : `/en${path}`;
  return NextResponse.rewrite(url);
}

function pageExists(path: string): boolean {
  const [, first, second, more] = path.split("/");
  if (!first) return path === "/";
  if (second === undefined) return TOP_LEVEL.has(first);
  return more === undefined && first === "tools" && isToolSlug(second);
}

async function guardAdmin(request: NextRequest, pathname: string) {
  const read = request.method === "GET" || request.method === "HEAD";
  // Opening the installed app (an Android intent) is a cross-site navigation, so the SameSite=Strict session
  // and device cookies are not sent. A same-origin hop sends them; no loop, since that hop is never cross-site.
  // Always to the fixed /admin entry (never the requested URL), so a link from another site cannot get an
  // arbitrary admin URL loaded with the Strict cookies. Never for /api/: Caddy forward_auth treats any 2xx as allowed.
  if (read && !pathname.startsWith("/api/") && request.headers.get("sec-fetch-site") === "cross-site" && request.headers.get("sec-fetch-mode") === "navigate") {
    console.info(`[auth] cross-site open ${pathname} session-cookie=${request.cookies.has(ADMIN_COOKIE)} device-cookie=${request.cookies.has(DEVICE_COOKIE)}`);
    return new NextResponse('<!doctype html><meta http-equiv="refresh" content="0;url=/admin"><title>Gestão</title>', {
      headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" },
    });
  }
  // Setup exists only until the one admin is created; its server action re-checks on POST.
  if (pathname === "/admin/setup") {
    return read && (await adminExists()) ? NextResponse.rewrite(new URL(NOT_FOUND, request.url)) : NextResponse.next();
  }
  if (pathname === "/admin/login") {
    return read && !(await adminExists()) ? NextResponse.redirect(new URL("/admin/setup", request.url)) : NextResponse.next();
  }
  if (pathname === "/api/admin/login") return NextResponse.next();

  if (await getAdminSession(request.cookies.get(ADMIN_COOKIE)?.value)) return NextResponse.next();

  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  return NextResponse.redirect(new URL("/admin/login", request.url));
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/api/admin/:path*",
    // Every public page path, in any locale; files with a dot (robots.txt, sw.js, icons) never match.
    "/((?!admin|api/|_next/|_404/)[^.]*)",
    // The IndexNow key file (32 hex chars + .txt) is served from public/.
    // Any other path with a dot (scanners asking for /config.php, /.env…) would reach [lang] and stream a 200: send it to the 404.
    "/((?!_next/|api/|admin|_404/|favicon\\.ico|robots\\.txt|sitemap\\.xml|manifest\\.webmanifest|llms\\.txt|sw\\.js|offline\\.html|[a-z0-9-]+\\.(?:png|svg)$|[a-f0-9]{32}\\.txt$).*\\..*)",
  ],
};
