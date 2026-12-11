import { prisma } from "@/lib/prisma";
import { MARKETS, countryForTurn } from "./markets";
import { PUBLIC_DOMAIN, SKIP_CATEGORIES } from "./parse";

// Businesses come from our own copy of OpenStreetMap (table Business, filled monthly by the osm-businesses task from
// Geofabrik extracts): the public Overpass servers banned the VPS on 2026-12-10, so no live map queries any more.

/** city is "City, country" so marketOf() reads the country from it. */
export type Candidate = { name: string; website: string; email: string | null; category: string; ref: string; city: string };

/** OUTREACH_COUNTRIES: "united kingdom; brazil". Every country in markets.ts by default; unknown names are ignored. */
export const outreachCountries = () => {
  const wanted = (process.env.OUTREACH_COUNTRIES ?? "")
    .split(";")
    .map((c) => c.trim().toLowerCase())
    .filter((c) => Object.hasOwn(MARKETS, c));
  return wanted.length ? wanted : Object.keys(MARKETS);
};

/** Next country in rotation that already has businesses imported. */
export async function nextCountry(): Promise<string | null> {
  const countries = outreachCountries();
  const ready = new Set((await prisma.business.groupBy({ by: ["country"], where: { country: { in: countries } } })).map((g) => g.country));
  const list = countries.filter((c) => ready.has(c));
  if (!list.length) return null;
  const key = "outreach:countryIndex";
  const row = await prisma.appState.findUnique({ where: { key } });
  const n = row ? Number(row.value) + 1 : 0;
  const value = String(Number.isSafeInteger(n) && n >= 0 ? n : 0);
  await prisma.appState.upsert({ where: { key }, create: { key, value }, update: { value } });
  return countryForTurn(list, Number(value));
}

/** Random businesses of a country whose domain was never looked at and is not on the do-not-contact list. */
export async function pickBusinesses(country: string, take: number): Promise<Candidate[]> {
  const rows = await prisma.$queryRaw<{ name: string; website: string; email: string | null; category: string; ref: string; city: string | null }[]>`
    select b.name, b.website, b.email, b.category, b.ref, b.city from "Business" b
    where b.country = ${country}
      and not exists (select 1 from "Lead" l where l.domain = b.domain)
      and not exists (select 1 from "DoNotContact" d where d.value = b.domain)
      and b.category <> all(${SKIP_CATEGORIES})
      and b.domain !~ ${PUBLIC_DOMAIN}
    order by random() limit ${take}`;
  return rows.map((r) => ({ ...r, city: `${r.city || "—"}, ${country}` }));
}
