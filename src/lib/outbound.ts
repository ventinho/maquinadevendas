import { createHmac } from "node:crypto";
import { clientIp } from "./rate-limit.ts";

type UtmFields = { id?: string; network?: string; affiliateUrl: string; utmSource: string; utmMedium: string; utmCampaign: string };

// Parâmetro de subid de cada rede: a rede devolve o valor no postback, que liga a venda ao produto.
// Hotmart e Kiwify devolvem o "sck" nas notificações de venda. Na Digistore24 usa-se {product_id} no URL (ex.: cam={product_id}).
const SUBID: Record<string, { param: string; max?: number }> = {
  Hotmart: { param: "sck" },
  Kiwify: { param: "sck" },
};

/**
 * Anexa os UTMs ao URL de afiliado. Devolve null se o URL não for http(s) (evita redirect para javascript:/data:).
 * `{product_id}` no URL (ex.: ?cam={product_id}) passa a ser o ID do produto, que a rede devolve no postback;
 * sem marcador, junta o subid da rede (SUBID) se o URL ainda não o tiver.
 */
export function buildAffiliateUrl(p: UtmFields): URL | null {
  let url: URL;
  try {
    url = new URL(p.affiliateUrl.replace(/\{product_id\}|%7Bproduct_id%7D/gi, encodeURIComponent(p.id ?? "")));
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  const sub = p.network ? SUBID[p.network] : undefined;
  if (sub && p.id && !/\{product_id\}|%7Bproduct_id%7D/i.test(p.affiliateUrl) && !url.searchParams.has(sub.param)) {
    url.searchParams.set(sub.param, sub.max ? p.id.slice(-sub.max) : p.id);
  }
  url.searchParams.set("utm_source", p.utmSource);
  url.searchParams.set("utm_medium", p.utmMedium);
  url.searchParams.set("utm_campaign", p.utmCampaign);
  return url;
}

/** Link de afiliado para a língua do visitante (ex.: a versão francesa da página de vendas); sem entrada, o principal. */
export function affiliateUrlFor(p: { affiliateUrl: string; affiliateUrls: unknown }, locale: string | null): string {
  const u = locale && p.affiliateUrls && typeof p.affiliateUrls === "object" ? (p.affiliateUrls as Record<string, unknown>)[locale] : undefined;
  return typeof u === "string" && u ? u : p.affiliateUrl;
}

/** IP do visitante (atrás do Caddy/Nginx) como HMAC: nunca guardamos o IP em claro. Sem IP_HASH_SALT não guarda nada. */
export function hashIp(headers: Headers): string | null {
  const salt = process.env.IP_HASH_SALT;
  const ip = clientIp(headers);
  if (!salt || !ip) return null;
  return createHmac("sha256", salt).update(ip).digest("hex");
}
