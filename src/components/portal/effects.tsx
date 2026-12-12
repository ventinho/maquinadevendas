"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/** Header that gains a shadow and tighter padding once the page scrolls. */
export function StickyHeader({ children }: { children: ReactNode }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <header
      data-scrolled={scrolled}
      className="sticky top-0 z-40 border-b border-transparent bg-paper/80 backdrop-blur-md backdrop-saturate-150 transition-[box-shadow,border-color,background-color] duration-300 data-[scrolled=true]:border-rule data-[scrolled=true]:bg-paper/90 data-[scrolled=true]:shadow-soft"
    >
      {children}
    </header>
  );
}

/** Violet light that follows the pointer across the hero. Static glow when motion is reduced or on touch. */
export function Spotlight({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches || matchMedia("(hover: none)").matches) return;
    let frame = 0;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--x", `${e.clientX - r.left}px`);
        el.style.setProperty("--y", `${e.clientY - r.top}px`);
      });
    };
    el.addEventListener("pointermove", move);
    return () => {
      el.removeEventListener("pointermove", move);
      cancelAnimationFrame(frame);
    };
  }, []);
  return (
    <div
      ref={ref}
      className={`relative isolate overflow-hidden [--x:70%] [--y:30%] ${className}`}
      style={{
        backgroundImage:
          "radial-gradient(520px circle at var(--x) var(--y), rgb(167 139 250 / 0.30), transparent 65%), radial-gradient(900px circle at 100% 0%, rgb(237 233 254 / 0.95), transparent 60%), radial-gradient(700px circle at 0% 100%, rgb(243 238 253 / 0.9), transparent 60%)",
      }}
    >
      {children}
    </div>
  );
}

/** Fades children up when they scroll into view; visible by default if JS never runs. */
export function Reveal({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || el.getBoundingClientRect().top < window.innerHeight) return;
    el.dataset.reveal = "pending";
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.dataset.reveal = "shown";
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} data-reveal="" style={{ transitionDelay: `${delay}ms` }} className={className}>
      {children}
    </div>
  );
}

/**
 * Scroll-linked depth: the layer drifts against the scroll by up to `shift` px each way while its section crosses the
 * viewport. Transform only (no background-attachment: fixed, which iOS ignores), so it runs the same on desktop and
 * touch; static when motion is reduced.
 */
export function Parallax({ children, shift = 40, className = "" }: { children: ReactNode; shift?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const anchor = el.parentElement ?? el;
    let frame = 0;
    const update = () => {
      frame = 0;
      const r = anchor.getBoundingClientRect();
      const vh = window.innerHeight;
      if (r.bottom < -vh || r.top > 2 * vh) return;
      // -1 when the section enters at the bottom, 0 centred, 1 when it leaves at the top.
      const p = Math.max(-1, Math.min(1, (vh / 2 - (r.top + r.height / 2)) / ((vh + r.height) / 2)));
      el.style.transform = `translate3d(0, ${(p * -shift).toFixed(1)}px, 0)`;
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      cancelAnimationFrame(frame);
    };
  }, [shift]);
  return (
    <div ref={ref} className={`will-change-transform ${className}`}>
      {children}
    </div>
  );
}

/** Reading progress bar pinned to the top edge. */
export function ScrollProgress() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const on = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      ref.current?.style.setProperty("transform", `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`);
    };
    on();
    addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);
  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[3px]">
      <div ref={ref} className="h-full origin-left bg-brand" style={{ transform: "scaleX(0)" }} />
    </div>
  );
}

/**
 * One pointer listener for the whole page: the card under the pointer gets --mx/--my so its .glow light follows it.
 * Mouse and pen only; touch has no hover, and the CSS keeps the light off under reduced motion.
 */
export function PointerGlow() {
  useEffect(() => {
    if (matchMedia("(hover: none)").matches) return;
    let frame = 0;
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const card = (e.target as Element | null)?.closest?.<HTMLElement>(".glow");
        if (!card) return;
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - r.left}px`);
        card.style.setProperty("--my", `${e.clientY - r.top}px`);
      });
    };
    document.addEventListener("pointermove", move, { passive: true });
    return () => {
      document.removeEventListener("pointermove", move);
      cancelAnimationFrame(frame);
    };
  }, []);
  return null;
}

/** Desktop button that returns to the top once the page has been scrolled well down. */
export function BackToTop({ label }: { label: string }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const on = () => setShow(scrollY > 1200);
    on();
    addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      data-show={show}
      tabIndex={show ? 0 : -1}
      onClick={() => scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })}
      className="fixed right-6 bottom-6 z-40 hidden size-12 items-center justify-center rounded-full border border-rule bg-surface text-brand-deep shadow-lift transition-[opacity,translate,background-color] duration-500 ease-[var(--ease-out-expo)] hover:bg-brand-soft data-[show=false]:pointer-events-none data-[show=false]:translate-y-4 data-[show=false]:opacity-0 md:flex"
    >
      <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 19V5M5 12l7-7 7 7" />
      </svg>
    </button>
  );
}

/**
 * Phone-only bar with the price and the offer button, shown once the page's own offer button (found by id) has
 * scrolled out of view, and hidden again near the footer so it never covers the disclosure or links there.
 */
export function StickyOffer({ watch, children }: { watch: string; children: ReactNode }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const target = document.getElementById(watch);
    if (!target) return;
    let above = false;
    const update = () => setShow(above && document.documentElement.scrollHeight - scrollY - innerHeight > 480);
    const io = new IntersectionObserver(([e]) => {
      above = !e.isIntersecting && e.boundingClientRect.top < 0;
      update();
    });
    io.observe(target);
    addEventListener("scroll", update, { passive: true });
    return () => {
      io.disconnect();
      removeEventListener("scroll", update);
    };
  }, [watch]);
  return (
    <div
      data-show={show}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-rule bg-paper/95 px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur transition-[translate,visibility] duration-500 ease-[var(--ease-out-expo)] data-[show=false]:invisible data-[show=false]:translate-y-full md:hidden"
    >
      {children}
    </div>
  );
}
