import { specKeys, type ComparableProduct, type SpecValue } from "@/lib/catalog";
import { Check, Cross, ExternalLink, Minus, Plus } from "./icons";
import { DiffToggle } from "./DiffToggle";
import { ProductImage } from "./ProductImage";
import { outboundHref, type Locale } from "@/lib/i18n/config";
import { getMessages, type Messages } from "@/lib/i18n/messages";
import { fmt, plural } from "@/lib/i18n/format";

type T = Messages["table"];

function YesNo({ on, t }: { on: boolean; t: T }) {
  return on ? (
    <span className="inline-flex size-7 items-center justify-center rounded-full bg-brand-soft text-brand-darker">
      <Check width={16} height={16} />
      <span className="sr-only">{t.yes}</span>
    </span>
  ) : (
    <span className="inline-flex size-7 items-center justify-center rounded-full bg-black/5 text-ink-soft">
      <Cross width={15} height={15} />
      <span className="sr-only">{t.no}</span>
    </span>
  );
}

function Value({ value, t }: { value: SpecValue | undefined; t: T }) {
  if (value === undefined || value === "") return <span className="text-ink-soft">—</span>;
  if (typeof value === "boolean") return <YesNo on={value} t={t} />;
  return <span className="font-medium">{value}</span>;
}

function Bullets({ items, kind }: { items: string[]; kind: "pro" | "con" }) {
  if (items.length === 0) return <span className="text-ink-soft">—</span>;
  return (
    <ul className="space-y-2">
      {items.map((item) => (
        <li key={item} className="flex gap-2">
          {kind === "pro" ? (
            <Plus width={16} height={16} className="mt-0.5 shrink-0 text-brand-deep" />
          ) : (
            <Minus width={16} height={16} className="mt-0.5 shrink-0 text-ink-soft" />
          )}
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function Offer({ p, label, locale, size = "md" }: { p: ComparableProduct; label: string; locale: Locale; size?: "md" | "sm" }) {
  return (
    <a
      href={outboundHref(p.id, locale)}
      rel="sponsored nofollow noopener"
      className={`group inline-flex items-center gap-2 rounded-full bg-brand-deep font-bold text-white no-underline shadow-soft transition-[background-color,transform,box-shadow] duration-300 ease-[var(--ease-out-expo)] hover:-translate-y-0.5 hover:bg-brand-darker hover:shadow-lift ${size === "md" ? "px-5 py-3 text-sm" : "px-4 py-2.5 text-[13px]"}`}
    >
      {label}<span className="sr-only">: {p.title}</span>
      <ExternalLink width={15} height={15} className="transition-transform duration-300 group-hover:translate-x-0.5" />
    </a>
  );
}

const same = (vals: unknown[]) => vals.length > 1 && vals.every((v) => JSON.stringify(v) === JSON.stringify(vals[0]));

/** One fact of one product: label left, value right, with a rule above. */
const row = "grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-start gap-x-4 border-t border-rule px-5 py-2.5";
const label = "text-[13px] font-semibold text-ink-soft";

/**
 * Products as columns that wrap instead of scrolling sideways. Each product spans the same number of rows of a
 * shared grid (subgrid), so a fact sits at the same height in every product of a line: still read across like a table.
 */
export function ComparisonTable({ locale, caption, products }: { locale: Locale; caption: string; products: ComparableProduct[] }) {
  const m = getMessages(locale);
  const t = m.table;
  const stated = (p: ComparableProduct, k: string) => p.specs[k] !== undefined && p.specs[k] !== "";
  // Facts every product states line up across products; the rest (a large union in big tabs) stay with their product, so no column fills with "—".
  const all = specKeys(products);
  const keys = all.filter((k) => products.every((p) => stated(p, k)));
  const extras = (p: ComparableProduct) => all.filter((k) => !keys.includes(k) && stated(p, k));
  const hasExtras = products.some((p) => extras(p).length > 0);
  const sameCount = keys.filter((k) => same(products.map((p) => p.specs[k]))).length;
  const tableId = "comparison";
  const rows = keys.length + (hasExtras ? 6 : 5); // head, best for, shared facts, [own facts], strengths, trade-offs, offer

  return (
    <div>
      {sameCount > 0 && (
        <DiffToggle target={tableId} label={m.diff.toggle} count={fmt(plural(locale, sameCount, m.diff.identical), { n: sameCount })} />
      )}
      <section aria-label={caption} className="overflow-hidden rounded-2xl border border-rule bg-surface shadow-lift">
        {/* -m-px hides the outer edge of each product's top/left rule, so only the lines between products show */}
        <div id={tableId} className="-m-px grid grid-cols-[repeat(auto-fit,minmax(min(100%,290px),1fr))] text-[14.5px] leading-snug">
          {products.map((p) => (
            <article key={p.id} aria-label={p.title} className="grid grid-rows-subgrid border-t border-l border-rule" style={{ gridRow: `span ${rows}` }}>
              <header className="px-5 pt-5 pb-4">
                {/* decorative here: the title right below names the product */}
                <span aria-hidden="true" className="mb-4 block overflow-hidden rounded-xl border border-rule">
                  {p.href ? (
                    <a href={p.href} tabIndex={-1}>
                      <ProductImage src={p.imageUrl ?? null} title={p.title} className="aspect-[16/10] w-full" />
                    </a>
                  ) : (
                    <ProductImage src={p.imageUrl ?? null} title={p.title} className="aspect-[16/10] w-full" />
                  )}
                </span>
                <h3 className="text-xl leading-tight font-extrabold tracking-[-0.01em] text-ink">
                  {p.href ? (
                    <a href={p.href} className="no-underline hover:text-brand-deep hover:underline">
                      {p.title}
                    </a>
                  ) : (
                    p.title
                  )}
                </h3>
                <p className="mt-1.5 max-w-[48ch] text-[13.5px] text-ink-soft">{p.summary}</p>
                <div className="mt-4">
                  <Offer p={p} locale={locale} label={m.common.seeOffer} size="sm" />
                </div>
              </header>
              <dl className="contents">
                <div className={`${row} bg-band`}>
                  <dt className="text-[13px] font-semibold text-brand-darker">{m.common.bestFor}</dt>
                  <dd className="font-semibold text-ink">{p.bestFor}</dd>
                </div>
                {keys.map((key) => (
                  <div key={key} className={row} data-same={same(products.map((q) => q.specs[key])) || undefined}>
                    <dt className={label}>{key}</dt>
                    <dd>
                      <Value value={p.specs[key]} t={t} />
                    </dd>
                  </div>
                ))}
              </dl>
              {hasExtras && (
                <dl className="border-t border-rule">
                    {extras(p).map((key) => (
                      <div key={key} className={`${row} first:border-t-0`}>
                        <dt className={label}>{key}</dt>
                        <dd>
                          <Value value={p.specs[key]} t={t} />
                        </dd>
                      </div>
                    ))}
                </dl>
              )}
              <dl className="contents">
                <div className="border-t border-rule px-5 py-3">
                  <dt className={`${label} mb-2`}>{m.common.strengths}</dt>
                  <dd>
                    <Bullets items={p.pros} kind="pro" />
                  </dd>
                </div>
                <div className="border-t border-rule px-5 py-3">
                  <dt className={`${label} mb-2`}>{m.common.tradeoffs}</dt>
                  <dd>
                    <Bullets items={p.cons} kind="con" />
                  </dd>
                </div>
              </dl>
              <div className="border-t border-rule px-5 pt-4 pb-6">
                <Offer p={p} locale={locale} label={m.common.seeOffer} />
              </div>
            </article>
          ))}
        </div>
      </section>
      <p className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-ink-soft">
        <span className="inline-flex items-center gap-2">
          <YesNo on t={t} /> {t.included}
        </span>
        <span className="inline-flex items-center gap-2">
          <YesNo on={false} t={t} /> {t.notIncluded}
        </span>
      </p>
    </div>
  );
}
