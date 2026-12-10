import { companyKey } from "./parse";

const TYPES = new Set(["ltd", "plc", "llp", "private-limited-guarant-nsc", "private-limited-guarant-nsc-limited-exemption"]);

/**
 * True when Companies House lists an active limited company / LLP / PLC with this name; null without
 * COMPANIES_HOUSE_API_KEY (free key) or when the API fails. Confirms the business is a corporate subscriber (PECR).
 */
export async function isRegisteredCompany(name: string): Promise<boolean | null> {
  const key = process.env.COMPANIES_HOUSE_API_KEY?.trim();
  const wanted = companyKey(name);
  if (!key || !wanted) return null;
  try {
    const res = await fetch(`https://api.company-information.service.gov.uk/search/companies?items_per_page=10&q=${encodeURIComponent(name)}`, {
      headers: { authorization: `Basic ${Buffer.from(`${key}:`).toString("base64")}` },
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { items?: { title?: string; company_status?: string; company_type?: string }[] };
    return (json.items ?? []).some((i) => i.company_status === "active" && TYPES.has(i.company_type ?? "") && companyKey(i.title ?? "") === wanted);
  } catch {
    return null;
  }
}
