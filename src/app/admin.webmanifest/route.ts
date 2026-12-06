import type { MetadataRoute } from "next";
import { BRAND } from "@/lib/site";

// A second installable app for the admin, served outside /admin so the browser can fetch it without the session cookie.
const manifest: MetadataRoute.Manifest = {
  id: "/admin",
  name: `${BRAND} Gestão`,
  short_name: "Gestão",
  description: "Painel de gestão privado.",
  lang: "pt-PT",
  start_url: "/admin",
  scope: "/admin",
  display: "standalone",
  background_color: "#faf7ff",
  theme_color: "#1a1030",
  icons: [
    { src: "/admin-icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
    { src: "/admin-icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
    { src: "/admin-icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
  ],
};

export function GET() {
  return new Response(JSON.stringify(manifest), { headers: { "Content-Type": "application/manifest+json" } });
}
