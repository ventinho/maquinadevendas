import type { MetadataRoute } from "next";
import { BRAND } from "@/lib/site";

// Icons live at the site root: the proxy 404s unknown two-segment paths such as /icons/x.png.
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: `${BRAND} — product comparisons`,
    short_name: BRAND,
    description: "Objective, side-by-side comparisons of business software and wellness products.",
    lang: "en",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#faf7ff",
    theme_color: "#faf7ff",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
