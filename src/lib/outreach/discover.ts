import { prisma } from "@/lib/prisma";

// Business discovery from OpenStreetMap (free, no account): offices, trades, clinics and schools with a name and a website in one city.
// Nominatim resolves the city to an OSM area once (cached in AppState); Overpass lists the offices.
// Both services ask for a descriptive User-Agent and light use: one city per run, every few hours.

export type Candidate = { name: string; website: string; email: string | null; category: string; ref: string };

// Only countries listed in markets.ts (B2B email allowed without prior consent). Rotation mixes countries.
const DEFAULT_CITIES = [
  "Manchester, United Kingdom", "New York, United States", "São Paulo, Brazil", "Dublin, Ireland", "Leeds, United Kingdom",
  "Los Angeles, United States", "Rio de Janeiro, Brazil", "Lisbon, Portugal", "Bristol, United Kingdom", "Chicago, United States",
  "Belo Horizonte, Brazil", "Paris, France", "Birmingham, United Kingdom", "Houston, United States", "Curitiba, Brazil",
  "Stockholm, Sweden", "Glasgow, United Kingdom", "Austin, United States", "Porto Alegre, Brazil", "Brussels, Belgium",
  "Edinburgh, United Kingdom", "Miami, United States", "Brasília, Brazil", "Liverpool, United Kingdom", "Seattle, United States",
  "Sheffield, United Kingdom", "Boston, United States", "Newcastle upon Tyne, United Kingdom", "San Francisco, United States",
  "Nottingham, United Kingdom", "Denver, United States", "Leicester, United Kingdom", "Cardiff, United Kingdom", "Belfast, United Kingdom",
  "Southampton, United Kingdom", "Brighton and Hove, United Kingdom", "Cambridge, United Kingdom", "Oxford, United Kingdom",
  "Reading, United Kingdom", "York, United Kingdom", "Aberdeen, United Kingdom",
].join("; ");

// Kinds of business with their own website that may need scheduling, invoicing or client tools.
const KINDS = ['["office"]', '["craft"]', '["healthcare"]', '["amenity"~"^(clinic|dentist|veterinary|coworking_space|driving_school|language_school|music_school)$"]'];

/** OUTREACH_CITIES: "City, Country; City, Country". Countries outside markets.ts are refused by the prospector. */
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
  // The main public instance is often overloaded (502/504) and a mirror may answer 200 with an HTML error page:
  // only a JSON answer counts; otherwise the mirror, then the main one again after a pause.
  type Answer = { elements?: { type: string; id: number; tags?: Record<string, string> }[] };
  let json: Answer | null = null;
  let last = "sem resposta";
  for (const [i, host] of ["https://overpass-api.de", "https://overpass.kumi.systems", "https://overpass-api.de"].entries()) {
    if (i === 2) await new Promise((r) => setTimeout(r, 30_000));
    const res = await fetch(`${host}/api/interpreter`, {
      method: "POST",
      headers: { "user-agent": ua(), "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ data: query }),
      signal: AbortSignal.timeout(150_000),
    }).catch(() => null);
    last = res ? String(res.status) : "sem resposta";
    if (!res?.ok || !res.headers.get("content-type")?.includes("json")) continue;
    json = (await res.json().catch(() => null)) as Answer | null;
    if (json) break;
  }
  if (!json) throw new Error(`O Overpass (OpenStreetMap) não devolveu a lista (${last}). Volta a tentar no próximo ciclo.`);
  return (json.elements ?? []).flatMap((e) => {
    const t = e.tags ?? {};
    const website = t.website || t["contact:website"];
    if (!t.name || !website) return [];
    return [{ name: t.name, website, email: (t.email || t["contact:email"] || "").toLowerCase() || null, category: t.office || t.craft || t.healthcare || t.amenity, ref: `${e.type}/${e.id}` }];
  });
}
