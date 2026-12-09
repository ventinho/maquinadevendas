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

const rowHead =
  "sticky left-0 z-10 w-28 min-w-28 bg-surface px-3 py-3 sm:px-4 text-left align-top text-[13px] font-semibold text-ink-soft sm:w-48 sm:min-w-48";
const cell = "min-w-56 px-4 py-3 align-top";

const same = (vals: unknown[]) => vals.length > 1 && vals.every((v) => JSON.stringify(v) === JSON.stringify(vals[0]));

export function ComparisonTable({ locale, caption, products }: { locale: Locale; caption: string; products: ComparableProduct[] }) {
  const m = getMessages(locale);
  const t = m.table;
  const keys = specKeys(products);
  const sameCount = keys.filter((k) => same(products.map((p) => p.specs[k]))).length;
  const tableId = "comparison";

  return (
    <div>
      {sameCount > 0 && (
        <DiffToggle target={tableId} label={m.diff.toggle} count={fmt(plural(locale, sameCount, m.diff.identical), { n: sameCount })} />
      )}
      <div id={tableId} className="scroll-x overflow-x-auto rounded-2xl border border-rule bg-surface shadow-lift">
        <table className="w-full border-collapse text-[14.5px] leading-snug">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr className="border-b border-rule">
              <td className={`${rowHead} align-bottom`} />
              {products.map((p) => (
                <th key={p.id} scope="col" className={`${cell} pt-5 pb-4 text-left font-normal`}>
                  {/* decorative here: the title right below names the product */}
                  <span aria-hidden="true" className="mb-4 block max-w-[300px] overflow-hidden rounded-xl border border-rule">
                    {p.href ? (
                      <a href={p.href} tabIndex={-1}>
                        <ProductImage src={p.imageUrl ?? null} title={p.title} className="aspect-[16/10] w-full" />
                      </a>
                    ) : (
                      <ProductImage src={p.imageUrl ?? null} title={p.title} className="aspect-[16/10] w-full" />
                    )}
                  </span>
                  <span className="block text-xl leading-tight font-extrabold tracking-[-0.01em] text-ink">
                    {p.href ? (
                      <a href={p.href} className="no-underline hover:text-brand-deep hover:underline">
                        {p.title}
                      </a>
                    ) : (
                      p.title
                    )}
                  </span>
                  <span className="mt-1.5 block max-w-[36ch] text-[13.5px] text-ink-soft">{p.summary}</span>
                  <span className="mt-4 block">
                    <Offer p={p} locale={locale} label={m.common.seeOffer} size="sm" />
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="[&>tr]:border-b [&>tr]:border-rule [&>tr:last-child]:border-0 [&>tr]:transition-colors [&>tr:hover]:bg-band/60">
            <tr className="bg-band">
              <th scope="row" className={`${rowHead} !bg-band !text-brand-darker`}>
                {m.common.bestFor}
              </th>
              {products.map((p) => (
                <td key={p.id} className={`${cell} font-semibold text-ink`}>
                  {p.bestFor}
                </td>
              ))}
            </tr>
            {keys.map((key) => (
              <tr key={key} data-same={same(products.map((p) => p.specs[key])) || undefined}>
                <th scope="row" className={rowHead}>
                  {key}
                </th>
                {products.map((p) => (
                  <td key={p.id} className={cell}>
                    <Value value={p.specs[key]} t={t} />
                  </td>
                ))}
              </tr>
            ))}
            <tr>
              <th scope="row" className={rowHead}>
                {m.common.strengths}
              </th>
              {products.map((p) => (
                <td key={p.id} className={cell}>
                  <Bullets items={p.pros} kind="pro" />
                </td>
              ))}
            </tr>
            <tr>
              <th scope="row" className={rowHead}>
                {m.common.tradeoffs}
              </th>
              {products.map((p) => (
                <td key={p.id} className={cell}>
                  <Bullets items={p.cons} kind="con" />
                </td>
              ))}
            </tr>
            <tr>
              <td className={rowHead} />
              {products.map((p) => (
                <td key={p.id} className={`${cell} pt-4 pb-6`}>
                  <Offer p={p} locale={locale} label={m.common.seeOffer} />
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <p className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-ink-soft">
        <span className="inline-flex items-center gap-2">
          <YesNo on t={t} /> {t.included}
        </span>
        <span className="inline-flex items-center gap-2">
          <YesNo on={false} t={t} /> {t.notIncluded}
        </span>
        <span>{t.notStated}</span>
      </p>
    </div>
  );
}
