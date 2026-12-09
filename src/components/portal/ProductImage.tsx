/* eslint-disable @next/next/no-img-element -- images come from vendor/network hosts that are not known at build time */

/** Product photo, or a lettered tile in the brand colours when no image is set. */
export function ProductImage({ src, title, className = "", eager = false }: { src: string | null; title: string; className?: string; eager?: boolean }) {
  if (src) {
    return (
      <img
        src={src}
        alt={title}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        referrerPolicy="no-referrer"
        className={`bg-surface object-contain ${className}`}
      />
    );
  }
  return (
    <div aria-hidden className={`flex items-center justify-center bg-gradient-to-br from-brand-soft to-band ${className}`}>
      <span className="text-[clamp(2rem,6vw,3.5rem)] font-extrabold tracking-[-0.04em] text-brand-deep/80">
        {title
          .split(/\s+/)
          .slice(0, 2)
          .map((w) => w[0])
          .join("")
          .toUpperCase()}
      </span>
    </div>
  );
}
