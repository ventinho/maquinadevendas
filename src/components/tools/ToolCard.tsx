import Link from "next/link";
import { localePath, type Locale } from "@/lib/i18n/config";
import { getMessages, type Messages } from "@/lib/i18n/messages";
import { formatPrice, type ToolDef } from "@/lib/tools/registry";
import { ArrowRight, Check } from "@/components/portal/icons";

/** One tool, wide: what it does, what Pro adds, the price and the way in. */
export function ToolCard({ locale, tool }: { locale: Locale; tool: ToolDef }) {
  const m = getMessages(locale);
  const c = m.tools[tool.slug as keyof Messages["tools"]];
  const href = localePath(locale, `/tools/${tool.slug}`);
  return (
    <article className="glow group relative grid gap-8 rounded-3xl border border-rule bg-surface p-7 shadow-soft transition-[box-shadow,transform] duration-500 ease-[var(--ease-out-expo)] hover:-translate-y-1 hover:shadow-lift sm:p-10 lg:grid-cols-[1.3fr_1fr]">
      <div>
        <h3 className="text-[clamp(1.8rem,3.4vw,2.6rem)] leading-none font-extrabold tracking-[-0.03em]">
          <Link href={href} className="no-underline after:absolute after:inset-0 hover:text-brand-deep">{tool.name}</Link>
        </h3>
        <p className="mt-3 text-lg font-bold text-brand-deep">{c.tagline}</p>
        <p className="mt-4 max-w-[58ch] text-ink-soft">{c.summary}</p>
        <span className="mt-7 inline-flex min-h-12 items-center gap-2 rounded-full bg-brand-deep px-7 font-bold text-white transition-colors group-hover:bg-brand-darker">
          {m.common.openTool} <ArrowRight width={18} height={18} className="transition-transform duration-300 group-hover:translate-x-1" />
        </span>
      </div>
      <div className="self-end rounded-2xl bg-band p-6">
        <p className="flex items-baseline justify-between gap-4 border-b border-rule pb-3">
          <span className="font-bold">{m.tool.freeTitle}</span>
          <span className="font-extrabold tabular-nums">$0</span>
        </p>
        <p className="flex items-baseline justify-between gap-4 pt-3">
          <span className="font-bold">{m.tool.proTitle}</span>
          <span className="text-right">
            <span className="text-xl font-extrabold text-brand-darker tabular-nums">{formatPrice(tool)}</span>
            <span className="block text-[12px] text-ink-soft">{m.common.oneTime}</span>
          </span>
        </p>
        <ul className="mt-4 space-y-2 text-[14px]">
          {c.proFeatures.map((f) => (
            <li key={f} className="flex gap-2.5">
              <Check width={16} height={16} className="mt-0.5 shrink-0 text-brand-deep" /> {f}
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}
