// Countries the prospector may email (pure, so node:test can load it). Only countries whose rules allow B2B email
// to a company's general inbox without prior consent, with an opt-out (admin decision, 2026-12-10). Germany, Austria,
// Spain, Italy, the Netherlands, Denmark and Poland require prior consent even between companies: never listed here.

export type Market = {
  code: "uk" | "us" | "ie" | "br" | "pt" | "fr" | "se" | "be";
  /** Language the email is written in, for the model. */
  language: string;
  /** Site locale of the comparison link (the site has no pt-PT: Portugal gets pt-br). */
  locale: "en" | "fr" | "pt-br";
  /** Words on a website that show the business is a company, not a sole trader. */
  corporate: RegExp[];
  firstPerson: RegExp;
  footer: { disclosure: (brand: string) => string; compare: string; button: string; unsubscribe: string; unsubscribeTail: string; stop: string };
};

const EN_FIRST = /\b(I|[Ww]e|[Mm]y|[Oo]urs?|[Uu]s|I'm|[Ww]e're|I've)\b/;
const PT_FIRST = /(^|[^\p{L}])(eu|nós|nosso|nossa|nossos|nossas|meu|minha|meus|minhas)(?![\p{L}])/iu;
const FR_FIRST = /(^|[^\p{L}])(je|j'|nous|notre|nos|mon|ma|mes)(?![\p{L}])/iu;

const EN_FOOTER: Market["footer"] = {
  disclosure: (b) => `${b} is an independent comparison site and may earn a commission if a purchase is made through links on it. This never changes the comparison.`,
  compare: "Side-by-side comparison",
  button: "See the side-by-side comparison",
  unsubscribe: "Unsubscribe",
  unsubscribeTail: " from these emails.",
  stop: "To stop receiving these emails",
};
const PT_FOOTER: Market["footer"] = {
  disclosure: (b) => `O ${b} é um site independente de comparação e pode receber uma comissão quando uma compra é feita através dos seus links. Isso nunca altera a comparação.`,
  compare: "Comparação lado a lado",
  button: "Ver a comparação lado a lado",
  unsubscribe: "Cancelar",
  unsubscribeTail: " o envio destes emails.",
  stop: "Para deixar de receber estes emails",
};
const FR_FOOTER: Market["footer"] = {
  disclosure: (b) => `${b} est un site de comparaison indépendant et peut percevoir une commission lorsqu'un achat est effectué via ses liens. Cela ne change jamais la comparaison.`,
  compare: "Comparaison côte à côte",
  button: "Voir la comparaison côte à côte",
  unsubscribe: "Se désabonner",
  unsubscribeTail: " de ces emails.",
  stop: "Pour ne plus recevoir ces emails",
};

const UK_CORP = /\b(registered in (england|scotland|wales|northern ireland)|company (registration )?(no\.?|number)|registered (office|company)|ltd|limited|llp|plc)\b/i;

const en = { language: "British English", locale: "en" as const, firstPerson: EN_FIRST, footer: EN_FOOTER };
export const MARKETS: Record<string, Market> = {
  "united kingdom": { code: "uk", ...en, corporate: [UK_CORP] },
  "united states": { code: "us", ...en, language: "American English", corporate: [/\b(inc|llc|l\.l\.c|corp|corporation|incorporated|pllc|ltd)\b/i] },
  ireland: { code: "ie", ...en, corporate: [/\b(ltd|limited|dac|clg|plc|teoranta|registered in ireland|company (registration )?(no\.?|number)|cro (no\.?|number))\b/i] },
  sweden: { code: "se", ...en, corporate: [/\bAB\b/, /\b(aktiebolag|\(publ\))/i] },
  brazil: { code: "br", language: "Brazilian Portuguese", locale: "pt-br", firstPerson: PT_FIRST, footer: PT_FOOTER, corporate: [/\b(ltda|eireli|cnpj)\b/i, /\bS\.?\/?A\b/] },
  portugal: { code: "pt", language: "European Portuguese (Portugal)", locale: "pt-br", firstPerson: PT_FIRST, footer: PT_FOOTER, corporate: [/\b(lda|nipc|unipessoal|capital social)\b/i, /\bS\.A\./] },
  france: { code: "fr", language: "French", locale: "fr", firstPerson: FR_FIRST, footer: FR_FOOTER, corporate: [/\b(SAS|SASU|SARL|EURL|SA|SCOP)\b/, /\b(RCS|capital social|capital de)\b/i] },
  belgium: { code: "be", language: "French", locale: "fr", firstPerson: FR_FIRST, footer: FR_FOOTER, corporate: [/\b(SRL|SA|BV|NV|SPRL|BVBA|SCRL|SC)\b/] },
};

/** Market of "City, Country"; null for a country not listed above (the prospector then skips the city). */
export function marketOf(city: string | null | undefined): Market | null {
  const country = city?.split(",").pop()?.trim().toLowerCase();
  return (country && MARKETS[country]) || null;
}

/** English rules when the city is unknown (old leads stored no city). */
export const marketOrUk = (city: string | null | undefined) => marketOf(city) ?? MARKETS["united kingdom"];

/** Market with the most buying power (decision of the administrator, 2026-12-11): 2 of every 3 rounds once it has businesses. */
export const PRIORITY_COUNTRY = "united states";

/** Country for round number `turn` among the countries that already have businesses. */
export function countryForTurn(ready: string[], turn: number): string | null {
  if (!ready.length) return null;
  const others = ready.filter((c) => c !== PRIORITY_COUNTRY);
  if (!ready.includes(PRIORITY_COUNTRY) || !others.length) return ready[turn % ready.length];
  if (turn % 3 !== 2) return PRIORITY_COUNTRY;
  return others[Math.floor(turn / 3) % others.length];
}
