"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";

/**
 * Disclosure dropdown of links. Keyboard: Enter/Space opens, arrows/Home/End move between links, Escape closes and
 * returns focus to the button, focus leaving the menu or a click outside closes it. On open, focus goes to the
 * link marked aria-current (else the first).
 */
export function useDropdown() {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const listId = useId();

  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", outside);
    (root.current?.querySelector<HTMLElement>('[aria-current]:is(a)') ?? root.current?.querySelector<HTMLElement>("ul a"))?.focus();
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Escape" && open) {
      setOpen(false);
      button.current?.focus();
      return;
    }
    if (!open || (e.key !== "ArrowDown" && e.key !== "ArrowUp" && e.key !== "Home" && e.key !== "End")) return;
    e.preventDefault();
    const links = [...(root.current?.querySelectorAll<HTMLElement>("ul a") ?? [])];
    const at = links.indexOf(document.activeElement as HTMLElement);
    const next = e.key === "Home" ? 0 : e.key === "End" ? links.length - 1 : (at + (e.key === "ArrowDown" ? 1 : -1) + links.length) % links.length;
    links[next]?.focus();
  };

  return {
    open,
    setOpen,
    listId,
    rootProps: { ref: root, onKeyDown, onBlur: (e: React.FocusEvent) => !root.current?.contains(e.relatedTarget as Node) && setOpen(false) },
    buttonProps: { ref: button, type: "button" as const, "aria-expanded": open, "aria-controls": listId, onClick: () => setOpen((o) => !o) },
  };
}
