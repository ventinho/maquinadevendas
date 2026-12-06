import type { Metadata } from "next";
import { InstallPrompt } from "@/components/Pwa";

export const metadata: Metadata = {
  title: { default: "Gestão", template: "%s · Gestão" },
  robots: { index: false, follow: false },
  // Its own installable app (dark icon, opens on /admin), separate from the public site.
  manifest: "/admin.webmanifest",
  appleWebApp: { capable: true, title: "Gestão", statusBarStyle: "default" },
  icons: { apple: "/admin-apple-icon.png" },
};

export default function AdminRoot({ children }: LayoutProps<"/admin">) {
  return <div lang="pt-PT" className="flex flex-1 flex-col">
      {children}
      <InstallPrompt lang="pt" />
    </div>;
}
