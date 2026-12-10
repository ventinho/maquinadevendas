// OPL lines from `osmium cat -f opl` (pure, so node:test can load it). Format: "n123 v1 ... Tkey=value,key2=value2 x.. y..";
// a space, comma, equals or percent inside a tag is written as %hex%.

const TYPE: Record<string, string> = { n: "node", w: "way", r: "relation" };
const unescape = (s: string) => s.replace(/%([0-9a-f]{1,6})%/gi, (_, h: string) => String.fromCodePoint(parseInt(h, 16)));

export function parseOpl(line: string): { ref: string; tags: Record<string, string> } | null {
  const fields = line.trim().split(" ");
  const id = fields[0] ?? "";
  if (!TYPE[id[0]] || !/^\d+$/.test(id.slice(1))) return null;
  const t = fields.find((f) => f.startsWith("T"));
  const tags: Record<string, string> = {};
  for (const pair of (t ?? "T").slice(1).split(",")) {
    const eq = pair.indexOf("=");
    if (eq > 0) tags[unescape(pair.slice(0, eq))] = unescape(pair.slice(eq + 1));
  }
  return { ref: `${TYPE[id[0]]}/${id.slice(1)}`, tags };
}

/** A row for the Business table, or null when the object has no name or no usable website. */
export function businessOf(line: string, domainOf: (url: string) => string | null) {
  const o = parseOpl(line);
  if (!o) return null;
  const t = o.tags;
  const website = (t.website || t["contact:website"] || "").split(";")[0].trim();
  const domain = website ? domainOf(website) : null;
  if (!t.name || !domain) return null;
  const email = (t.email || t["contact:email"] || "").split(";")[0].trim().toLowerCase();
  return {
    ref: o.ref,
    name: t.name.slice(0, 200),
    website: website.slice(0, 500),
    domain,
    email: email || null,
    city: (t["addr:city"] || "").slice(0, 120) || null,
    category: (t.office || t.craft || t.healthcare || t.amenity || "business").slice(0, 60),
  };
}
