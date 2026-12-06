import Link from "next/link";
import { ProductImage } from "./ProductImage";
import { ArrowRight } from "./icons";

export type CardProduct = { href: string; title: string; summary: string; imageUrl: string | null; price: string | null; category: string };

export function ProductCard({ p }: { p: CardProduct }) {
  return (
    <Link
      href={p.href}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-rule bg-surface no-underline shadow-soft transition-[box-shadow,transform,border-color] duration-500 ease-[var(--ease-out-expo)] hover:-translate-y-1 hover:border-brand hover:shadow-lift"
    >
      <div className="overflow-hidden border-b border-rule">
        <ProductImage
          src={p.imageUrl}
          title={p.title}
          className="aspect-[4/3] w-full transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.04]"
        />
      </div>
      <div className="flex flex-1 flex-col p-3.5 sm:p-5">
        <p className="text-[12.5px] font-semibold text-ink-soft">{p.category}</p>
        <h3 className="mt-1 text-[16px] leading-tight sm:text-lg font-extrabold tracking-[-0.01em] text-ink group-hover:text-brand-deep">{p.title}</h3>
        <p className="mt-2 line-clamp-2 text-sm text-ink-soft">{p.summary}</p>
        <div className="mt-auto flex items-end justify-between gap-2 pt-4 sm:pt-5">
          {p.price ? (
            <span className="text-[14px] leading-tight font-extrabold text-ink tabular-nums sm:text-[17px]">{p.price}</span>
          ) : (
            <span className="text-sm text-ink-soft">See details</span>
          )}
          <span className="hidden size-9 shrink-0 sm:inline-flex items-center justify-center rounded-full bg-brand-soft text-brand-darker transition-colors duration-300 group-hover:bg-brand-deep group-hover:text-white">
            <ArrowRight width={17} height={17} />
            <span className="sr-only">View {p.title}</span>
          </span>
        </div>
      </div>
    </Link>
  );
}
