import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import { BRAND } from "@/lib/site";
import "./globals.css";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
});

export const metadata: Metadata = {
  title: { default: `${BRAND} — side-by-side product comparisons`, template: `%s · ${BRAND}` },
  description: "Objective, side-by-side comparisons of business software and wellness products.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${archivo.variable} h-full`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
