import { prisma } from "@/lib/prisma";

// Business discovery from OpenStreetMap (free, no account): offices with a name and a website in one city.
// Nominatim resolves the city to an OSM area once (cached in AppState); Overpass lists the offices.
// Both services ask for a descriptive User-Agent and light use: one city per run, every few hours.

export type Candidate = { name: string; website: string; email: string | null; category: string; ref: string };

const DEFAULT_CITIES = "Manchester, United Kingdom; Leeds, United Kingdom; Bristol, United Kingdom; Birmingham, United Kingdom; Glasgow, United Kingdom; Edinburgh, United Kingdom";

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
  const hits = (await res.json()) as { osm_type: string; osm_id: number }[];
  const rel = hits.find((h) => h.osm_type === "relation");
  if (!rel) throw new Error(`Não foi possível encontrar a área de "${city}" no OpenStreetMap. Corrija OUTREACH_CITIES.`);
  const id = 3_600_000_000 + rel.osm_id;
  await prisma.appState.create({ data: { key, value: String(id) } }).catch(() => {});
  return id;
}

export async function findBusinesses(city: string): Promise<Candidate[]> {
  const id = await areaId(city);
  const query = `[out:json][timeout:90];area(${id})->.a;(nwr(area.a)["office"]["name"]["website"];nwr(area.a)["office"]["name"]["contact:website"];);out tags 400;`;
  const res = await fetch("https://overpass-api.de/api/interpreter", {
    method: "POST",
    headers: { "user-agent": ua(), "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ data: query }),
    signal: AbortSignal.timeout(120_000),
  });
  if (!res.ok) throw new Error(`O Overpass (OpenStreetMap) respondeu ${res.status}. Volta a tentar no próximo ciclo.`);
  const json = (await res.json()) as { elements?: { type: string; id: number; tags?: Record<string, string> }[] };
  return (json.elements ?? []).flatMap((e) => {
    const t = e.tags ?? {};
    const website = t.website || t["contact:website"];
    if (!t.name || !website) return [];
    return [{ name: t.name, website, email: (t.email || t["contact:email"] || "").toLowerCase() || null, category: t.office, ref: `${e.type}/${e.id}` }];
  });
}
