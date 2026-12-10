// HTML version of a prospecting email (the text version stays as the plain-text part). Pure, so node:test can load it.
// Email clients ignore <style> and modern CSS: tables, inline styles, 600 px, web-safe fonts, PNG logo.

export type EmailHtmlInput = {
  subject: string;
  body: string;
  brand: string;
  site: string;
  logoUrl: string;
  pageUrl: string;
  product: { title: string; bestFor: string; priceLabel: string | null; imageUrl: string | null } | null;
  postalAddress: string;
  unsubscribeUrl: string;
  /** Language of the email (html lang) and its footer; English when absent. */
  lang?: string;
  footer?: { disclosure: (brand: string) => string; button: string; unsubscribe: string; unsubscribeTail: string };
};

const EN = {
  disclosure: (b: string) => `${b} is an independent comparison site and may earn a commission if a purchase is made through links on it. This never changes the comparison.`,
  button: "See the side-by-side comparison",
  unsubscribe: "Unsubscribe",
  unsubscribeTail: " from these emails.",
};

const C = { paper: "#faf7ff", surface: "#ffffff", ink: "#1d1433", soft: "#5d5378", rule: "#e7e0f6", brand: "#7c3aed", darker: "#4c1d95", band: "#f3eefd" };
const FONT = "Archivo, 'Helvetica Neue', Helvetica, Arial, sans-serif";

export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Escaped paragraph with bare https links made clickable. */
const paragraph = (text: string) =>
  esc(text)
    .replace(/https:\/\/[^\s<]+[^\s<.,;:!?)]/g, (u) => `<a href="${u}" style="color:${C.brand};text-decoration:underline;">${u}</a>`)
    .replace(/\n/g, "<br>");

const link = (href: string, label: string, style = "") => `<a href="${esc(href)}" style="color:${C.brand};text-decoration:underline;${style}">${label}</a>`;

export function composeEmailHtml(p: EmailHtmlInput): string {
  const f = p.footer ?? EN;
  const paras = p.body.trim().split(/\n{2,}/).map((t) => `<p style="margin:0 0 16px;">${paragraph(t.trim())}</p>`).join("");
  const host = p.site.replace(/^https?:\/\//, "");
  const card = p.product
    ? `<tr><td style="padding:8px 32px 8px;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid ${C.rule};border-radius:14px;background:${C.band};">
    <tr>${
      p.product.imageUrl
        ? `<td width="112" valign="top" style="padding:16px 0 16px 16px;"><a href="${esc(p.pageUrl)}"><img src="${esc(p.product.imageUrl)}" width="96" height="96" alt="${esc(p.product.title)}" style="display:block;width:96px;height:96px;object-fit:cover;border-radius:10px;border:0;background:${C.surface};"></a></td>`
        : ""
    }
      <td valign="top" style="padding:16px;">
        <a href="${esc(p.pageUrl)}" style="font-size:17px;line-height:1.3;font-weight:800;color:${C.ink};text-decoration:none;">${esc(p.product.title)}</a>
        ${p.product.bestFor ? `<p style="margin:6px 0 0;font-size:14px;line-height:1.5;color:${C.soft};">${esc(p.product.bestFor)}</p>` : ""}
        ${p.product.priceLabel ? `<p style="margin:6px 0 0;font-size:14px;font-weight:700;color:${C.darker};font-variant-numeric:tabular-nums;">${esc(p.product.priceLabel)}</p>` : ""}
      </td>
    </tr>
  </table>
</td></tr>`
    : "";
  return `<!DOCTYPE html>
<html lang="${esc(p.lang ?? "en")}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${esc(p.subject)}</title></head>
<body style="margin:0;padding:0;background:${C.paper};">
<span style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(p.body.trim().split("\n")[0].slice(0, 120))}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.paper};">
<tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:${C.surface};border:1px solid ${C.rule};border-radius:18px;font-family:${FONT};color:${C.ink};">
  <tr><td style="padding:24px 32px 18px;border-bottom:1px solid ${C.rule};">
    <a href="${esc(p.site)}" style="text-decoration:none;color:${C.ink};">
      <img src="${esc(p.logoUrl)}" width="32" height="32" alt="" style="display:inline-block;vertical-align:middle;border:0;border-radius:8px;">
      <span style="display:inline-block;vertical-align:middle;margin-left:10px;font-size:20px;font-weight:800;letter-spacing:-0.02em;">${esc(p.brand)}</span>
    </a>
  </td></tr>
  <tr><td style="padding:28px 32px 4px;font-size:16px;line-height:1.6;">${paras}</td></tr>
  ${card}
  <tr><td style="padding:16px 32px 8px;">
    <a href="${esc(p.pageUrl)}" style="display:inline-block;background:${C.brand};color:#ffffff;font-size:15px;font-weight:700;text-decoration:none;padding:12px 22px;border-radius:999px;">${esc(f.button)}</a>
  </td></tr>
  <tr><td style="padding:16px 32px 24px;font-size:13px;line-height:1.5;color:${C.soft};">
    ${esc(f.disclosure(p.brand))}
  </td></tr>
  <tr><td style="padding:18px 32px 24px;border-top:1px solid ${C.rule};font-size:12px;line-height:1.6;color:${C.soft};">
    ${esc(p.brand)} · ${link(p.site, esc(host))}<br>${esc(p.postalAddress.trim())}<br>
    ${link(p.unsubscribeUrl, esc(f.unsubscribe), `color:${C.soft};`)}${esc(f.unsubscribeTail)}
  </td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
}
