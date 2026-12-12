import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { TOOLS } from "@/lib/tools/registry";
import { LOCALES, LOCALE_INFO, localePath } from "@/lib/i18n/config";

const pages = [
  { path: "/", priority: 1 },
  { path: "/tools", priority: 0.8 },
  ...TOOLS.map((t) => ({ path: `/tools/${t.slug}`, priority: 0.9 })),
  { path: "/terms", priority: 0.2 },
  { path: "/cookie-policy", priority: 0.2 },
];

const abs = (p: string) => `${SITE_URL}${p === "/" ? "" : p}`;

export default function sitemap(): MetadataRoute.Sitemap {
  return pages.flatMap(({ path, priority }) =>
    LOCALES.map((l) => ({
      url: abs(localePath(l, path)),
      changeFrequency: "weekly" as const,
      priority,
      alternates: { languages: { ...Object.fromEntries(LOCALES.map((x) => [LOCALE_INFO[x].hreflang, abs(localePath(x, path))])), "x-default": abs(path) } },
    })),
  );
}
