import { SITE_URL, BRAND } from "@/lib/site";
import { TOOLS, formatPrice } from "@/lib/tools/registry";
import { en } from "@/lib/i18n/messages/en";

// llms.txt (llmstxt.org): a plain summary of the site for AI assistants, built from the tool registry.
export function GET() {
  const lines = [
    `# ${BRAND}`,
    "",
    `> ${en.meta.siteDescription}`,
    "",
    "The same pages exist in French (/fr), Spanish (/es), German (/de), Italian (/it) and Brazilian Portuguese (/pt-br).",
    "",
    "## Tools",
    "",
    ...TOOLS.map((t) => `- [${t.name}](${SITE_URL}/tools/${t.slug}): ${en.tools[t.slug].summary} Free version; Pro ${formatPrice(t)} one-time.`),
    "",
    "## Optional",
    "",
    `- [Terms](${SITE_URL}/terms)`,
    `- [Cookie policy](${SITE_URL}/cookie-policy)`,
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600" } });
}
