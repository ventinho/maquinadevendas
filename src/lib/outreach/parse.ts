// Pure helpers (no imports) so node:test can load them.

/** Bare lower-case host without "www.", or null for anything that is not an http(s) URL. */
export function domainOf(url: string): string | null {
  try {
    const u = new URL(/^https?:\/\//i.test(url) ? url : `https://${url}`);
    return /^https?:$/.test(u.protocol) && u.hostname.includes(".") ? u.hostname.toLowerCase().replace(/^www\./, "") : null;
  } catch {
    return null;
  }
}

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

// Pages come from strangers (anyone can list a website on OpenStreetMap), so every pattern here runs in linear time
// on a capped input: no unbounded lazy scans, no quantifiers that can restart at every position.
const MAX_HTML = 300_000;
const BLOCK = /<(script|style|noscript|svg|template)\b/gi;

/** Removes <script>…</script> style blocks and <!-- comments --> with indexOf (linear); an unclosed one cuts the rest. */
function stripBlocks(html: string): string {
  const lower = html.toLowerCase();
  let out = "";
  let i = 0;
  while (i < html.length) {
    BLOCK.lastIndex = i;
    const m = BLOCK.exec(lower);
    const c = lower.indexOf("<!--", i);
    if (!m && c < 0) break;
    const isComment = c >= 0 && (!m || c < m.index);
    const start = isComment ? c : m!.index;
    out += html.slice(i, start) + " ";
    const close = isComment ? "-->" : `</${m![1]}`;
    const end = lower.indexOf(close, start + 4);
    if (end < 0) return out;
    i = isComment ? end + 3 : Math.max(lower.indexOf(">", end), end) + 1;
  }
  return out + html.slice(i);
}

/** Visible text of a page, collapsed, without scripts/styles. */
export function htmlToText(html: string): string {
  return stripBlocks(html.slice(0, MAX_HTML))
    .replace(/<[^<>]*>/g, " ")
    .replace(/&(#x?[0-9a-f]{1,6}|[a-z]{1,8});/gi, (m, e: string) => {
      if (e[0] === "#") {
        const code = e[1].toLowerCase() === "x" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
        return Number.isFinite(code) && code > 0 && code < 0x110000 ? String.fromCodePoint(code) : " ";
      }
      return ENTITIES[e.toLowerCase()] ?? m;
    })
    .replace(/\s+/g, " ")
    .trim();
}

const EMAIL = /[a-z0-9._%+-]{1,64}@[a-z0-9-]{1,63}(?:\.[a-z0-9-]{1,63}){0,6}\.[a-z]{2,24}/gi;
export const isEmail = (e: string) => e.length <= 254 && /^[a-z0-9._%+-]{1,64}@[a-z0-9-]{1,63}(?:\.[a-z0-9-]{1,63}){0,6}\.[a-z]{2,24}$/.test(e);

/** Addresses from mailto: links and from the visible text, lower-cased and de-duplicated. */
export function extractEmails(html: string): string[] {
  const found = new Set<string>();
  for (const m of html.slice(0, MAX_HTML).matchAll(/mailto:([^"'?>\s]{1,254})/gi)) {
    try {
      const e = decodeURIComponent(m[1]).toLowerCase();
      if (isEmail(e)) found.add(e);
    } catch {
      // malformed escape
    }
  }
  for (const m of htmlToText(html).matchAll(EMAIL)) found.add(m[0].toLowerCase().replace(/\.$/, ""));
  return [...found].filter((e) => !/\.(png|jpe?g|gif|webp|svg)$/.test(e));
}

// Role mailboxes, best first. A person's address (jane@, j.smith@) is never kept: no personal data in the leads table.
// Local forms come after the English ones: pt (contato, geral, comercial…), fr (bonjour, commercial), sv (kontakt, hej).
const ROLES = [
  "sales", "hello", "info", "enquiries", "enquiry", "contact", "office", "team", "general", "mail", "admin", "hi", "studio", "reception", "accounts",
  "comercial", "vendas", "contato", "contacto", "geral", "atendimento", "ola", "commercial", "bonjour", "accueil", "kontakt", "hej",
  // More shared mailboxes (2026-12-11): front desks, bookings, support and shop inboxes are read by the business, not one person.
  "contactus", "getintouch", "enquire", "inquiries", "inquiry", "business", "newbusiness", "partners", "partnerships", "marketing",
  "support", "help", "helpdesk", "service", "services", "customerservice", "customercare", "care", "bookings", "booking", "appointments",
  "reservations", "orders", "order", "shop", "store", "sales1", "info1", "welcome", "post", "frontdesk", "clinic", "salon", "practice",
  "secretaria", "recepcao", "loja", "orcamentos", "suporte", "agendamento", "marcacoes", "reservas", "financeiro",
  "infos", "secretariat", "devis", "rendezvous", "boutique", "serviceclient",
  "kundtjanst", "kundservice", "bokning", "butik", "kontor", "ekonomi",
];
// "contact-us", "info.uk", "sales-2": separators, a 2-3 letter country tag or a number do not make it personal.
// Any other tail ("info.jane") may be a name, so it is refused.
const roleOf = (local: string): string | null => {
  const flat = local.replace(/[-._]/g, "");
  if (ROLES.includes(flat)) return flat;
  const m = /^([a-z]+)[-._]([a-z]{2,3}|\d{1,3})$/.exec(local);
  return m && ROLES.includes(m[1]) ? m[1] : null;
};
const roleRank = (email: string) => ROLES.indexOf(roleOf(email.split("@")[0]) ?? "");

/** Public bodies, courts, universities and professional or non-profit registries: never a buyer of the products. Same text is used as a Postgres regex. */
export const PUBLIC_DOMAIN = String.raw`(^|\.)(gov|gouv|mil|edu|jus|mp|leg|nhs|ac|sch|police)(\.[a-z]{2,3})*$|\.(org|coop)\.br$`;
/** OpenStreetMap kinds that are not businesses. */
export const SKIP_CATEGORIES = ["government", "diplomatic", "hospital", "association", "ngo", "charity", "educational_institution", "research", "political_party", "religion", "union"];

export const isRoleEmail = (email: string) => roleOf(email.split("@")[0]) !== null;

/** Best valid role address on the company's own domain (or a subdomain of it), or null. */
export function pickRoleEmail(emails: string[], domain: string): string | null {
  const own = emails.filter((e) => {
    const d = e.split("@")[1] ?? "";
    return isEmail(e) && isRoleEmail(e) && (d === domain || d.endsWith(`.${domain}`));
  });
  own.sort((a, b) => roleRank(a) - roleRank(b));
  return own[0] ?? null;
}

/**
 * UK rules (PECR) allow B2B email without prior consent only to corporate subscribers (limited companies, LLPs, plc);
 * sole traders and partnerships count as individuals. A registered-company footer is the signal used here.
 */
export function corporateSignal(text: string, patterns?: RegExp[]): boolean {
  if (patterns) return patterns.some((p) => p.test(text));
  return /\b(registered in (england|scotland|wales|northern ireland)|company (registration )?(no\.?|number)|registered (office|company)|\bltd\b|\blimited\b|\bllp\b|\bplc\b)/i.test(text);
}

/** Company name without legal suffixes or punctuation, to compare a site's name with a Companies House record. */
export function companyKey(name: string): string {
  return name
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9 ]+/g, " ")
    .split(/\s+/)
    .filter((w) => w && !["ltd", "limited", "plc", "llp", "the", "uk", "co", "company"].includes(w))
    .join(" ");
}

const LINK = /<a\b[^>]{0,500}?href=["']([^"'<>]{1,300})["'][^>]{0,500}>([^<]{0,80})/gi;

/** Up to 3 same-site links to contact/about pages found in the menu or footer. */
export function contactLinks(html: string, baseUrl: string): string[] {
  const base = new URL(baseUrl);
  const host = base.hostname.replace(/^www\./, "");
  const out: string[] = [];
  for (const m of html.slice(0, MAX_HTML).matchAll(LINK)) {
    if (!/contact|get-in-touch|about|enquir/i.test(`${m[1]} ${m[2]}`)) continue;
    try {
      const u = new URL(m[1], base);
      if (u.hostname.replace(/^www\./, "") !== host || !/^https?:$/.test(u.protocol)) continue;
      u.hash = "";
      const s = u.toString();
      if (!out.includes(s) && s !== base.toString()) out.push(s);
    } catch {
      // bad href: ignore
    }
    if (out.length >= 3) break;
  }
  return out;
}

/** Problems that make a draft unusable; empty = fine. Same voice rules as the rest of the site. */
export function copyProblems(subject: string, body: string, firstPerson = /\b(I|[Ww]e|[Mm]y|[Oo]urs?|[Uu]s|I'm|[Ww]e're|I've)\b/): string[] {
  const out: string[] = [];
  const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;
  if (words(body) < 35 || words(body) > 150) out.push("tamanho do texto");
  if (words(subject) < 1 || words(subject) > 8) out.push("assunto");
  const all = `${subject} ${body}`;
  if (firstPerson.test(all)) out.push("primeira pessoa");
  if (/https?:\/\/|www\./i.test(all)) out.push("contém links");
  if (/\b(amazing|game[- ]?changer|revolutionary|incredible|unbelievable|must[- ]have|limited time|act now|guaranteed|free money)\b/i.test(all)) out.push("linguagem exagerada");
  return out;
}

/** Final text: body, affiliate disclosure, comparison link, sender identity, postal address and opt-out link. */
export type FooterText = { disclosure: (brand: string) => string; compare: string; stop: string };
const EN_FOOTER: FooterText = {
  disclosure: (b) => `${b} is an independent comparison site and may earn a commission if a purchase is made through links on it. This never changes the comparison.`,
  compare: "Side-by-side comparison",
  stop: "To stop receiving these emails",
};

export function composeEmail(p: { body: string; brand: string; site: string; pageUrl: string; postalAddress: string; unsubscribeUrl: string; footer?: FooterText }): string {
  const f = p.footer ?? EN_FOOTER;
  return [
    p.body.trim(),
    f.disclosure(p.brand),
    `${f.compare}: ${p.pageUrl}`,
    "--",
    `${p.brand} · ${p.site}`,
    p.postalAddress.trim(),
    `${f.stop}: ${p.unsubscribeUrl}`,
  ].join("\n\n");
}
