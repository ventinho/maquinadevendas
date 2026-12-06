import { Fragment, type ReactNode } from "react";
import { LOCALE_INFO, type Locale } from "./config";

type Vars = Record<string, string | number>;
export type PluralForms = { one: string; other: string };

/** "{n} rows" + {n: 3} -> "3 rows". Unknown placeholders are left visible so a missing variable is noticed. */
export function fmt(text: string, vars: Vars = {}): string {
  return text.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
}

/** Plural form for a count in this locale (CLDR categories other than "one" fall back to "other"). */
export function plural(locale: Locale, n: number, forms: PluralForms): string {
  return new Intl.PluralRules(LOCALE_INFO[locale].hreflang).select(n) === "one" ? forms.one : forms.other;
}

/** "a, b and c" in the locale's own words. */
export function joinList(locale: Locale, items: string[]): string {
  return new Intl.ListFormat(LOCALE_INFO[locale].hreflang, { type: "conjunction" }).format(items);
}

/** Dates in the locale's long form, e.g. "6 December 2026" / "6. Dezember 2026". */
export function longDate(locale: Locale, iso: string): string {
  return new Intl.DateTimeFormat(LOCALE_INFO[locale].hreflang, { dateStyle: "long", timeZone: "UTC" }).format(new Date(iso));
}

/** Renders "Read the <link>policy</link>." with a component per tag; untagged text stays plain. */
export function rich(text: string, tags: Record<string, (chunk: string) => ReactNode>): ReactNode {
  // split() with two groups yields [text, whole tag, tag name, text, ...]: step 3 at a time.
  const parts = text.split(/(<(\w+)>.*?<\/\2>)/g);
  const out: ReactNode[] = [];
  for (let i = 0; i < parts.length; i += 3) {
    if (parts[i]) out.push(parts[i]);
    const tag = parts[i + 1]?.match(/^<(\w+)>(.*?)<\/\1>$/);
    if (tag) out.push(<Fragment key={i}>{tags[tag[1]] ? tags[tag[1]](tag[2]) : tag[2]}</Fragment>);
  }
  return out;
}
