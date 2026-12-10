"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/** Counts a page view on each navigation. No cookies; the referrer is only sent on the first page of the visit. */
export function PageViewBeacon() {
  const path = usePathname();
  const first = useRef(true);
  useEffect(() => {
    const body = JSON.stringify({ p: location.pathname, r: first.current ? document.referrer : "" });
    first.current = false;
    if (!navigator.sendBeacon?.("/api/pv", new Blob([body], { type: "application/json" }))) {
      fetch("/api/pv", { method: "POST", body, keepalive: true, headers: { "content-type": "application/json" } }).catch(() => {});
    }
  }, [path]);
  return null;
}
