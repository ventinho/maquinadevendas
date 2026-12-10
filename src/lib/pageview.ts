import { createHmac } from "node:crypto";

// Pure helpers for the page-view and click counters (node:test loads this file).

export const BOT_UA = /bot|crawl|spider|slurp|preview|facebookexternalhit|curl|wget|python|headless|lighthouse|monitor/i;

/**
 * Not a person: declared bots, plus what the link scanners seen on 2026-12-08/10 sent. Browsers years out of date
 * (Chrome < 115, Firefox < 100), the iPhone that Chrome DevTools emulates (iOS 13.2.3) and tools that add
 * "compatible;" to a Chrome string (BuiltWith).
 * shortcut: fixed version floors; raise them about once a year.
 */
export function isAutomated(ua: string): boolean {
  if (!ua || BOT_UA.test(ua)) return true;
  const chrome = Number(ua.match(/Chrome\/(\d+)/)?.[1]);
  const firefox = Number(ua.match(/Firefox\/(\d+)/)?.[1]);
  if ((chrome && chrome < 115) || (firefox && firefox < 100)) return true;
  return /iPhone OS 13_2_3 /.test(ua) || /like Gecko; compatible;/.test(ua);
}

/** The admin browses with a session or remembered-device cookie: those visits and clicks are not counted. */
export const isAdminRequest = (cookie: string | null, names: string[]) =>
  !!cookie && cookie.split(";").some((c) => names.includes(c.split("=")[0].trim()));

/** The click came from a page of this site (the Referer), not from an email, a list or the redirect itself. */
export function fromOwnPage(referer: string | null, ownHost: string): boolean {
  if (!referer) return false;
  try {
    const u = new URL(referer);
    return u.hostname.replace(/^www\./, "") === ownHost.replace(/^www\./, "") && !u.pathname.startsWith("/api/");
  } catch {
    return false;
  }
}

/** Daily one-way visitor id (IP + user agent + UTC day); the same person cannot be followed to the next day. */
export const visitorId = (salt: string, ip: string, ua: string, day = new Date().toISOString().slice(0, 10)) =>
  createHmac("sha256", salt).update(`${ip}|${ua}|${day}`).digest("hex").slice(0, 32);

export function deviceOf(ua: string): "mobile" | "tablet" | "desktop" {
  if (/ipad|tablet|(android(?!.*mobile))/i.test(ua)) return "tablet";
  if (/mobi|iphone|android/i.test(ua)) return "mobile";
  return "desktop";
}

/** Host of the page the visitor came from, without www; null for direct visits and for our own pages. */
export function referrerHostOf(referrer: unknown, ownHost: string): string | null {
  if (typeof referrer !== "string" || !referrer) return null;
  try {
    const u = new URL(referrer);
    if (!/^https?:$/.test(u.protocol)) return null;
    const host = u.hostname.toLowerCase().replace(/^www\./, "");
    return host === ownHost.replace(/^www\./, "") ? null : host.slice(0, 120);
  } catch {
    return null;
  }
}

/** A public path worth counting: "/", "/fr/b2b-saas/x"; never the admin, the API or files. */
export function countablePath(p: unknown): string | null {
  if (typeof p !== "string" || !p.startsWith("/") || p.length > 300) return null;
  if (/^\/(admin|api|_next)(\/|$)/.test(p) || /\.[a-z0-9]{2,5}$/i.test(p)) return null;
  return p.replace(/\/+$/, "") || "/";
}
