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

const GEOFABRIK: Record<string, string> = {
  "united kingdom": "europe/united-kingdom",
  "united states": "north-america/us",
  ireland: "europe/ireland-and-northern-ireland",
  sweden: "europe/sweden",
  brazil: "south-america/brazil",
  portugal: "europe/portugal",
  france: "europe/france",
  belgium: "europe/belgium",
};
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
  const countries = outreachCountries().filter((c) => GEOFABRIK[c]);
  const stamps = await prisma.appState.findMany({ where: { key: { in: countries.map((c) => `osm:imported:${c}`) } } });
  const age = (c: string) => Date.now() - new Date(stamps.find((s) => s.key === `osm:imported:${c}`)?.value ?? 0).getTime();
  const country = countries.filter((c) => age(c) > MAX_AGE_MS).sort((a, b) => age(b) - age(a))[0];
  if (!country) return { status: "SKIPPED", summary: "As listas de empresas de todos os países têm menos de 30 dias." };

  const dir = path.join(videoDir(), "osm");
  await mkdir(dir, { recursive: true });
  const slug = GEOFABRIK[country].split("/")[1];
  const pbf = path.join(dir, `${slug}.osm.pbf`);
  const kinds = path.join(dir, `${slug}.kinds.pbf`);
  const opl = path.join(dir, `${slug}.opl`);
  try {
    const res = await fetch(`https://download.geofabrik.de/${GEOFABRIK[country]}-latest.osm.pbf`, {
      headers: { "user-agent": `PlainspecxBot/1.0 (${process.env.PUBLIC_BASE_URL?.trim() || "comparison site"}; monthly)` },
      signal: AbortSignal.timeout(40 * 60_000),
    });
    if (!res.ok || !res.body) throw new Error(`O Geofabrik respondeu ${res.status} para ${country}.`);
    await pipeline(Readable.fromWeb(res.body as never), createWriteStream(pbf));
    await run(["tags-filter", pbf, ...KINDS, "-R", "--overwrite", "-o", kinds]);
    await rm(pbf, { force: true });
    await run(["tags-filter", kinds, "nwr/website", "nwr/contact:website", "-R", "--overwrite", "-f", "opl", "-o", opl]);

    const rows: NonNullable<ReturnType<typeof businessOf>>[] = [];
    for await (const line of createInterface({ input: createReadStream(opl) })) {
      const b = businessOf(line, domainOf);
      if (b) rows.push(b);
    }
    await prisma.business.deleteMany({ where: { country } });
    for (let i = 0; i < rows.length; i += 2000) {
      await prisma.business.createMany({ data: rows.slice(i, i + 2000).map((r) => ({ ...r, country })), skipDuplicates: true });
    }
    const key = `osm:imported:${country}`;
    const value = new Date().toISOString();
    await prisma.appState.upsert({ where: { key }, create: { key, value }, update: { value } });
    return { status: "SUCCESS", summary: `${country}: ${rows.length} empresas com website copiadas do OpenStreetMap.`, detail: { country, count: rows.length } };
  } finally {
    await Promise.all([pbf, kinds, opl].map((f) => rm(f, { force: true })));
  }
}
