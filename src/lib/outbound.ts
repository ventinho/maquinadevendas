import { createHmac } from "node:crypto";
import { clientIp } from "./rate-limit.ts";

type UtmFields = { id?: string; affiliateUrl: string; utmSource: string; utmMedium: string; utmCampaign: string };

/**
 * Anexa os UTMs ao URL de afiliado. Devolve null se o URL não for http(s) (evita redirect para javascript:/data:).
 * `{product_id}` no URL (ex.: ?subId1={product_id}) passa a ser o ID do produto, que a rede devolve no postback.
 */
export function buildAffiliateUrl(p: UtmFields): URL | null {
  let url: URL;
  try {
    url = new URL(p.affiliateUrl.replace(/\{product_id\}|%7Bproduct_id%7D/gi, encodeURIComponent(p.id ?? "")));
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  url.searchParams.set("utm_source", p.utmSource);
  url.searchParams.set("utm_medium", p.utmMedium);
  url.searchParams.set("utm_campaign", p.utmCampaign);
  return url;
}

/** IP do visitante (atrás do Caddy/Nginx) como HMAC: nunca guardamos o IP em claro. Sem IP_HASH_SALT não guarda nada. */
export function hashIp(headers: Headers): string | null {
  const salt = process.env.IP_HASH_SALT;
  const ip = clientIp(headers);
  if (!salt || !ip) return null;
  return createHmac("sha256", salt).update(ip).digest("hex");
}
