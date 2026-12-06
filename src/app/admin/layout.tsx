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

const INSTALL = {
  label: "Instalar a aplicação",
  title: "Instalar a Gestão",
  body: "Adicione-a ao ecrã principal para abrir o painel num toque, em ecrã inteiro.",
  ios: "Toque em Partilhar e depois em “Adicionar ao ecrã principal”.",
  install: "Instalar",
  later: "Agora não",
};

export default function AdminRoot({ children }: LayoutProps<"/admin">) {
  return <div lang="pt-PT" className="flex flex-1 flex-col">
      {children}
      <InstallPrompt copy={INSTALL} icon="/admin-icon-192.png" />
    </div>;
}
