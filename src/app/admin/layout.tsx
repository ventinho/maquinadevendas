import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Gestão", template: "%s · Gestão" },
  robots: { index: false, follow: false },
};

export default function AdminRoot({ children }: LayoutProps<"/admin">) {
  return <div lang="pt-PT" className="flex flex-1 flex-col">{children}</div>;
}
