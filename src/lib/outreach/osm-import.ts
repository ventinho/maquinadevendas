import { spawn } from "node:child_process";
import { createReadStream, createWriteStream } from "node:fs";
import { mkdir, rm } from "node:fs/promises";
import path from "node:path";
import { createInterface } from "node:readline";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { prisma } from "@/lib/prisma";
import { videoDir } from "@/lib/video/storage";
import type { TaskResult } from "@/lib/autopilot/tasks";
import { businessOf } from "./opl";
import { domainOf } from "./parse";
import { outreachCountries } from "./discover";

// Monthly copy of the businesses with a website from Geofabrik's OpenStreetMap extracts (ODbL), one country per run.
// osmium-tool is installed in the Docker image. The extract is deleted after filtering.

// Big countries come in parts (Geofabrik sub-regions): the download runs at ~2 MB/s and one task must finish well
// inside the scheduler's 45-minute lease. Small countries first, so the prospector has several markets early.
const US_STATES = "alabama alaska arizona arkansas california colorado connecticut delaware district-of-columbia florida georgia hawaii idaho illinois indiana iowa kansas kentucky louisiana maine maryland massachusetts michigan minnesota mississippi missouri montana nebraska nevada new-hampshire new-jersey new-mexico new-york north-carolina north-dakota ohio oklahoma oregon pennsylvania rhode-island south-carolina south-dakota tennessee texas utah vermont virginia washington west-virginia wisconsin wyoming";
const FR_REGIONS = "ile-de-france rhone-alpes provence-alpes-cote-d-azur nord-pas-de-calais aquitaine midi-pyrenees pays-de-la-loire bretagne languedoc-roussillon alsace lorraine centre haute-normandie basse-normandie picardie bourgogne poitou-charentes champagne-ardenne franche-comte auvergne limousin corse";
export const REGIONS: { country: string; path: string }[] = [
  { country: "united kingdom", path: "europe/united-kingdom" },
  { country: "ireland", path: "europe/ireland-and-northern-ireland" },
  { country: "portugal", path: "europe/portugal" },
  { country: "belgium", path: "europe/belgium" },
  { country: "sweden", path: "europe/sweden" },
  ...["sudeste", "sul", "nordeste", "centro-oeste", "norte"].map((r) => ({ country: "brazil", path: `south-america/brazil/${r}` })),
  ...FR_REGIONS.split(" ").map((r) => ({ country: "france", path: `europe/france/${r}` })),
  ...US_STATES.split(" ").map((r) => ({ country: "united states", path: `north-america/us/${r}` })),
];
const MAX_AGE_MS = 30 * 86_400_000;
const KINDS = ["nwr/office", "nwr/craft", "nwr/healthcare", "nwr/amenity=clinic,dentist,veterinary,coworking_space,driving_school,language_school,music_school"];

function run(args: string[]): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(/*turbopackIgnore: true*/ "osmium", args, { stdio: ["ignore", "ignore", "pipe"] });
    let err = "";
    child.stderr.on("data", (d: Buffer) => (err = (err + d.toString()).slice(-500)));
    child.on("error", reject);
    child.on("close", (code) => (code === 0 ? resolve() : reject(new Error(`osmium terminou com o código ${code}: ${err.trim()}`))));
  });
}

export async function importNextCountry(): Promise<TaskResult> {
  const wanted = new Set(outreachCountries());
  const regions = REGIONS.filter((r) => wanted.has(r.country));
  const stamps = await prisma.appState.findMany({ where: { key: { in: regions.map((r) => `osm:imported:${r.path}`) } } });
  const age = (p: string) => Date.now() - new Date(stamps.find((s) => s.key === `osm:imported:${p}`)?.value ?? 0).getTime();
  // Stable sort: never-imported regions keep the list order.
  const next = regions.filter((r) => age(r.path) > MAX_AGE_MS).sort((a, b) => age(b.path) - age(a.path))[0];
  if (!next) return { status: "SKIPPED", summary: "As listas de empresas de todas as regiões têm menos de 30 dias." };
  const { country, path: region } = next;

  const dir = path.join(videoDir(), "osm");
  await mkdir(dir, { recursive: true });
  const slug = region.split("/").pop()!;
  const pbf = path.join(dir, `${slug}.osm.pbf`);
  const kinds = path.join(dir, `${slug}.kinds.pbf`);
  const opl = path.join(dir, `${slug}.opl`);
  // A download that stops sending bytes is cut after 90 s instead of holding the scheduler lease for 30 min.
  const stall = new AbortController();
  let timer: NodeJS.Timeout | undefined;
  const kick = () => {
    clearTimeout(timer);
    timer = setTimeout(() => stall.abort(new Error(`O download do Geofabrik parou (${region}). Volta a tentar na próxima hora.`)), 90_000);
  };
  try {
    kick();
    const res = await fetch(`https://download.geofabrik.de/${region}-latest.osm.pbf`, {
      headers: { "user-agent": `PlainspecxBot/1.0 (${process.env.PUBLIC_BASE_URL?.trim() || "comparison site"}; monthly)` },
      signal: AbortSignal.any([stall.signal, AbortSignal.timeout(30 * 60_000)]),
    });
    if (!res.ok || !res.body) throw new Error(`O Geofabrik respondeu ${res.status} para ${region}.`);
    await pipeline(
      Readable.fromWeb(res.body as never),
      async function* (src: AsyncIterable<Buffer>) {
        for await (const chunk of src) {
          kick();
          yield chunk;
        }
      },
      createWriteStream(pbf),
      { signal: stall.signal },
    );
    clearTimeout(timer);
    await run(["tags-filter", pbf, ...KINDS, "-R", "--overwrite", "-o", kinds]);
    await rm(pbf, { force: true });
    await run(["tags-filter", kinds, "nwr/website", "nwr/contact:website", "-R", "--overwrite", "-f", "opl", "-o", opl]);

    const rows: NonNullable<ReturnType<typeof businessOf>>[] = [];
    for await (const line of createInterface({ input: createReadStream(opl) })) {
      const b = businessOf(line, domainOf);
      if (b) rows.push(b);
    }
    await prisma.business.deleteMany({ where: { region } });
    for (let i = 0; i < rows.length; i += 2000) {
      await prisma.business.createMany({ data: rows.slice(i, i + 2000).map((r) => ({ ...r, country, region })), skipDuplicates: true });
    }
    const key = `osm:imported:${region}`;
    const value = new Date().toISOString();
    await prisma.appState.upsert({ where: { key }, create: { key, value }, update: { value } });
    return { status: "SUCCESS", summary: `${region}: ${rows.length} empresas com website copiadas do OpenStreetMap.`, detail: { country, region, count: rows.length } };
  } finally {
    clearTimeout(timer);
    await Promise.all([pbf, kinds, opl].map((f) => rm(f, { force: true })));
  }
}
