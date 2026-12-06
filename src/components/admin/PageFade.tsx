"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** Re-keys on navigation so each panel page fades up once (the global reduced-motion rule turns it off). */
export function PageFade({ children }: { children: ReactNode }) {
  return (
    <div key={usePathname()} className="pop">
      {children}
    </div>
  );
}
