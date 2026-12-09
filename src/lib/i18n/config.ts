// Public-site languages. English is the default and lives at the root (no prefix); the others under /<locale>.
export const LOCALES = ["en", "fr", "es", "de", "it", "pt-br"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";
/** Every locale that needs a translation (all but the source language). */
export const TRANSLATED_LOCALES = LOCALES.filter((l): l is Exclude<Locale, "en"> => l !== DEFAULT_LOCALE);

export const LOCALE_INFO: Record<Locale, { name: string; english: string; hreflang: string; og: string; flag: "gb" | "fr" | "es" | "de" | "it" | "br" }> = {
  en: { name: "English", english: "English", hreflang: "en", og: "en_GB", flag: "gb" },
  fr: { name: "Français", english: "French", hreflang: "fr", og: "fr_FR", flag: "fr" },
  es: { name: "Español", english: "Spanish", hreflang: "es", og: "es_ES", flag: "es" },
  de: { name: "Deutsch", english: "German", hreflang: "de", og: "de_DE", flag: "de" },
  it: { name: "Italiano", english: "Italian", hreflang: "it", og: "it_IT", flag: "it" },
  "pt-br": { name: "Português (Brasil)", english: "Brazilian Portuguese", hreflang: "pt-BR", og: "pt_BR", flag: "br" },
};

export const isLocale = (v: string | undefined): v is Locale => !!v && (LOCALES as readonly string[]).includes(v);

/** Public path of a page in a locale: "/b2b-saas" -> "/fr/b2b-saas"; English keeps the bare path. */
export function localePath(locale: Locale, path: string): string {
  if (locale === DEFAULT_LOCALE) return path;
  return path === "/" ? `/${locale}` : `/${locale}${path}`;
}

/** "/fr/b2b-saas" -> { locale: "fr", path: "/b2b-saas" }; a path without a locale prefix is English. */
export function splitLocale(pathname: string): { locale: Locale; path: string } {
  const first = pathname.split("/")[1];
  if (isLocale(first) && first !== DEFAULT_LOCALE) return { locale: first, path: pathname.slice(first.length + 1) || "/" };
  return { locale: DEFAULT_LOCALE, path: pathname || "/" };
}

/** Canonical + hreflang links for one page (path without locale prefix). x-default is the English page. */
export function alternates(locale: Locale, path: string) {
  return {
    canonical: localePath(locale, path),
    languages: { ...Object.fromEntries(LOCALES.map((l) => [LOCALE_INFO[l].hreflang, localePath(l, path)])), "x-default": path },
  };
}

/** Tracked offer link; non-English pages pass their language so /api/outbound can use that locale's affiliate link. */
export const outboundHref = (id: string, locale: Locale) =>
  `/api/outbound/${encodeURIComponent(id)}${locale === DEFAULT_LOCALE ? "" : `?lang=${locale}`}`;
