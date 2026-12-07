import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import { BRAND, SITE_URL } from "@/lib/site";
import { RegisterServiceWorker } from "@/components/Pwa";
import "./globals.css";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
});

export const metadata: Metadata = {
  title: { default: `${BRAND} — side-by-side product comparisons`, template: `%s · ${BRAND}` },
  description: "Objective, side-by-side comparisons of business software and wellness products.",
  metadataBase: new URL(SITE_URL),
  applicationName: BRAND,
  openGraph: { type: "website", siteName: BRAND },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
  formatDetection: { telephone: false, email: false, address: false },
  // app/manifest.ts adds the manifest link; iOS reads these instead.
  appleWebApp: { capable: true, title: BRAND, statusBarStyle: "default" },
  icons: { apple: "/apple-icon.png" },
};

export const viewport: Viewport = { themeColor: "#faf7ff" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: the [lang] layout sets <html lang> before hydration on translated pages.
    <html lang="en" suppressHydrationWarning className={`${archivo.variable} h-full`}>
      <head>
        {/* Impact site ownership check; their checker reads the "value" attribute, not "content". */}
        <meta name="impact-site-verification" {...{ value: "36836e6a-dd36-417b-b58d-6054dde64644" }} />
      </head>
      <body className="min-h-full flex flex-col">
        {children}
        <RegisterServiceWorker />
      </body>
    </html>
  );
}
