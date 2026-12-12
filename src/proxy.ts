import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_COOKIE, DEVICE_COOKIE } from "@/lib/auth";
import { getAdminSession } from "@/lib/admin-session";
import { adminExists } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import { NICHES, isNicheSlug } from "@/lib/site";
import { DEFAULT_LOCALE, splitLocale } from "@/lib/i18n/config";
import { parsePair } from "@/lib/compare";
import { isToolSlug } from "@/lib/tools";

// Any path that matches no route (4 segments: deeper than any real page); Next answers with a real 404.
const NOT_FOUND = "/_404/not/found/x";
// Slugs are ASCII [a-z0-9-]; anything else (incl. malformed %-escapes) can never match.
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
// Single-segment routes that are not niches; anything else at /<x> is an unknown niche.
const TOP_LEVEL = new Set(["terms", "cookie-policy", "links", "tools"]);

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname.startsWith("/admin") || pathname.startsWith("/api/admin")) return guardAdmin(request, pathname);

  const url = request.nextUrl.clone();
  // Share-card images (/og/<niche>/<slug>, no locale, no dot, outside /api/ so crawlers may fetch them).
  if (pathname.startsWith("/og/")) {
    const [, , niche, slug, more] = pathname.split("/");
    const ok = more === undefined && !!niche && isNicheSlug(niche) && !!slug && (await isPublished(`${NICHES[niche].niche}/${slug}`));
    return ok ? NextResponse.next() : NextResponse.rewrite(new URL(NOT_FOUND, request.url));
  }
  // /en is only the internal home of the English pages: the public English URL has no prefix.
  if (pathname === "/en" || pathname.startsWith("/en/")) {
    url.pathname = pathname.slice(3) || "/";
    return NextResponse.redirect(url, 308);
  }
  const { locale, path } = splitLocale(pathname);
  // Unknown pages stream notFound() inside Suspense (HTTP 200), so the status is decided here.
  if (!(await pageExists(path))) return NextResponse.rewrite(new URL(NOT_FOUND, request.url));
  if (locale !== DEFAULT_LOCALE) return NextResponse.next();
  url.pathname = path === "/" ? "/en" : `/en${path}`;
  return NextResponse.rewrite(url);
}

async function pageExists(path: string): Promise<boolean> {
  const [, niche, slug, extra, more] = path.split("/");
  if (!niche) return path === "/";
  if (extra !== undefined) {
    if (more !== undefined || !isNicheSlug(niche) || !SLUG.test(slug) || !SLUG.test(extra)) return false;
    // /<niche>/best/<tab>: a category with at least two published products.
    if (slug === "best") {
      const tab = await prisma.categoryTab.findFirst({
        where: { niche: NICHES[niche].niche, slug: extra },
        select: { _count: { select: { products: { where: { status: "PUBLISHED" } } } } },
      });
      return (tab?._count.products ?? 0) >= 2;
    }
    const tabs = await publishedTabs(5_000);
    const tabOf = (s: string) => tabs.get(`${NICHES[niche].niche}/${s}`);
    // /<niche>/compare/<a>-vs-<b>: both published, same tab, canonical order.
    if (slug === "compare") return parsePair(extra).some(([a, b]) => tabOf(a) !== undefined && tabOf(a) === tabOf(b));
    // /<niche>/<slug>/alternatives: at least one other published product in the same tab.
    if (extra !== "alternatives" || tabOf(slug) === undefined) return false;
    return [...tabs].some(([k, tab]) => tab === tabOf(slug) && k !== `${NICHES[niche].niche}/${slug}`);
  }
  if (slug === undefined) return isNicheSlug(niche) || TOP_LEVEL.has(niche);
  if (niche === "tools") return isToolSlug(slug);
  return isNicheSlug(niche) && SLUG.test(slug) && (await isPublished(`${NICHES[niche].niche}/${slug}`));
}

// One query per interval instead of one per product request (a flood of random slugs cannot drain the pool).
// shortcut: per-process cache; an unpublished product keeps its 200 status for up to 60 s.
let cache: { at: number; tabs: Promise<Map<string, string>> } | null = null;
/** "NICHE/slug" -> tab id of every published product. */
function publishedTabs(maxAgeMs: number): Promise<Map<string, string>> {
  if (!cache || Date.now() - cache.at > maxAgeMs) {
    const tabs = prisma.product
      .findMany({ where: { status: "PUBLISHED" }, select: { niche: true, slug: true, tabId: true } })
      .then((rows) => new Map(rows.map((r) => [`${r.niche}/${r.slug}`, r.tabId])));
    const entry = { at: Date.now(), tabs };
    cache = entry;
    tabs.catch(() => { if (cache === entry) cache = null; });
  }
  return cache.tabs;
}
/** A miss re-reads at most every 5 s, so a product published a moment ago is found almost at once. */
const isPublished = async (key: string) => (await publishedTabs(60_000)).has(key) || (await publishedTabs(5_000)).has(key);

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
