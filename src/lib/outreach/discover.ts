import { prisma } from "@/lib/prisma";

// Business discovery from OpenStreetMap (free, no account): offices, trades, clinics and schools with a name and a website in one city.
// Nominatim resolves the city to an OSM area once (cached in AppState); Overpass lists the offices.
// Both services ask for a descriptive User-Agent and light use: one city per run, every few hours.

export type Candidate = { name: string; website: string; email: string | null; category: string; ref: string };

const DEFAULT_CITIES = [
  "Manchester", "Leeds", "Bristol", "Birmingham", "Glasgow", "Edinburgh", "Liverpool", "Sheffield", "Newcastle upon Tyne", "Nottingham",
  "Leicester", "Cardiff", "Belfast", "Southampton", "Brighton and Hove", "Cambridge", "Oxford", "Reading", "York", "Aberdeen",
]
  .map((c) => `${c}, United Kingdom`)
  .join("; ");

// Kinds of business with their own website that may need scheduling, invoicing or client tools.
const KINDS = ['["office"]', '["craft"]', '["healthcare"]', '["amenity"~"^(clinic|dentist|veterinary|coworking_space|driving_school|language_school|music_school)$"]'];

/** OUTREACH_CITIES: "City, Country; City, Country". UK by default (B2B rules there are clear for limited companies). */
export const outreachCities = () =>
  (process.env.OUTREACH_CITIES?.trim() || DEFAULT_CITIES)
    .split(";")
    .map((c) => c.trim())
    .filter(Boolean);

const ua = () => `PlainspecxBot/1.0 (${process.env.PUBLIC_BASE_URL?.trim() || "comparison site"})`;

/** Picks the next city in rotation. */
export async function nextCity(): Promise<string> {
  const cities = outreachCities();
  const key = "outreach:cityIndex";
  const row = await prisma.appState.findUnique({ where: { key } });
  const i = row ? (Number(row.value) + 1) % cities.length : 0;
  const value = String(Number.isFinite(i) ? i : 0);
  await prisma.appState.upsert({ where: { key }, create: { key, value }, update: { value } });
  return cities[Number(value)];
}

async function areaId(city: string): Promise<number> {
  const key = `outreach:area:${city.toLowerCase()}`;
  const cached = await prisma.appState.findUnique({ where: { key } });
  if (cached) return Number(cached.value);
  const res = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&q=${encodeURIComponent(city)}`, {
    headers: { "user-agent": ua(), "accept-language": "en" },
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) throw new Error(`O Nominatim (OpenStreetMap) respondeu ${res.status} ao procurar "${city}".`);
  const hits = (await res.json()) as { osm_type: string; osm_id: number; lat?: string; lon?: string }[];
  let rel = hits.find((h) => h.osm_type === "relation");
  // Some cities are only a point (Glasgow): use the council area around it.
  if (!rel && hits[0]?.lat && hits[0]?.lon) {
    const r = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=8&lat=${hits[0].lat}&lon=${hits[0].lon}`, {
      headers: { "user-agent": ua(), "accept-language": "en" },
      signal: AbortSignal.timeout(20_000),
    });
    const area = r.ok ? ((await r.json()) as { osm_type?: string; osm_id?: number }) : null;
    if (area?.osm_type === "relation" && area.osm_id) rel = { osm_type: "relation", osm_id: area.osm_id };
  }
  if (!rel) throw new Error(`Não foi possível encontrar a área de "${city}" no OpenStreetMap. Corrija OUTREACH_CITIES.`);
  const id = 3_600_000_000 + rel.osm_id;
  await prisma.appState.create({ data: { key, value: String(id) } }).catch(() => {});
  return id;
}

export async function findBusinesses(city: string): Promise<Candidate[]> {
  const id = await areaId(city);
  const sets = KINDS.map((k) => `nwr(area.a)${k}["name"]["website"];nwr(area.a)${k}["name"]["contact:website"];`).join("");
  const query = `[out:json][timeout:120];area(${id})->.a;(${sets});out tags 1000;`;
  // The main public instance is often overloaded (502/504): fall back to a public mirror.
  let res: Response | null = null;
  for (const host of ["https://overpass-api.de", "https://overpass.kumi.systems"]) {
    res = await fetch(`${host}/api/interpreter`, {
      method: "POST",
      headers: { "user-agent": ua(), "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ data: query }),
      signal: AbortSignal.timeout(150_000),
    }).catch(() => null);
    if (res?.ok) break;
  }
  if (!res?.ok) throw new Error(`O Overpass (OpenStreetMap) respondeu ${res?.status ?? "sem resposta"}. Volta a tentar no próximo ciclo.`);
  const json = (await res.json()) as { elements?: { type: string; id: number; tags?: Record<string, string> }[] };
  return (json.elements ?? []).flatMap((e) => {
    const t = e.tags ?? {};
    const website = t.website || t["contact:website"];
    if (!t.name || !website) return [];
    return [{ name: t.name, website, email: (t.email || t["contact:email"] || "").toLowerCase() || null, category: t.office || t.craft || t.healthcare || t.amenity, ref: `${e.type}/${e.id}` }];
  });
}
