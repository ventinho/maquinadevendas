import { specKeys, type ComparableProduct, type SpecValue } from "@/lib/catalog";

function Dot({ on }: { on: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span
        aria-hidden
        className={`inline-block size-[11px] rounded-full border-[1.5px] border-ink ${on ? "bg-ink" : ""}`}
      />
      <span className="sr-only">{on ? "Yes" : "No"}</span>
    </span>
  );
}

function Value({ value }: { value: SpecValue | undefined }) {
  if (value === undefined || value === "") return <span className="text-ink-soft">—</span>;
  if (typeof value === "boolean") return <Dot on={value} />;
  return <>{value}</>;
}

function Bullets({ items }: { items: string[] }) {
  if (items.length === 0) return <span className="text-ink-soft">—</span>;
  return (
    <ul className="space-y-1.5">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

const rowHead =
  "sticky left-0 z-10 w-36 min-w-36 bg-paper px-3 py-2.5 text-left align-top text-[13px] font-semibold text-ink-soft sm:w-52 sm:min-w-52";
const cell = "min-w-52 px-3 py-2.5 align-top";

export function ComparisonTable({ caption, products }: { caption: string; products: ComparableProduct[] }) {
  const keys = specKeys(products);

  return (
    <div className="scroll-x overflow-x-auto">
      <table className="w-full border-collapse text-sm leading-snug">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b-2 border-ink">
            <td className={rowHead} />
            {products.map((p) => (
              <th key={p.id} scope="col" className={`${cell} pb-3 text-left`}>
                <span className="block text-lg leading-tight font-extrabold [font-stretch:85%]">{p.title}</span>
                <span className="mt-1 block max-w-[34ch] text-[13px] font-normal text-ink-soft">{p.summary}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="[&>tr]:border-b [&>tr]:border-rule">
          <tr className="bg-ink text-paper">
            <th scope="row" className={`${rowHead} !bg-ink !text-paper`}>
              Best for
            </th>
            {products.map((p) => (
              <td key={p.id} className={`${cell} font-semibold`}>
                {p.bestFor}
              </td>
            ))}
          </tr>
          {keys.map((key) => (
            <tr key={key}>
              <th scope="row" className={rowHead}>
                {key}
              </th>
              {products.map((p) => (
                <td key={p.id} className={cell}>
                  <Value value={p.specs[key]} />
                </td>
              ))}
            </tr>
          ))}
          <tr>
            <th scope="row" className={rowHead}>
              Strengths
            </th>
            {products.map((p) => (
              <td key={p.id} className={cell}>
                <Bullets items={p.pros} />
              </td>
            ))}
          </tr>
          <tr>
            <th scope="row" className={`${rowHead} !text-ink`}>
              Trade-offs
            </th>
            {products.map((p) => (
              <td key={p.id} className={cell}>
                <Bullets items={p.cons} />
              </td>
            ))}
          </tr>
          <tr className="!border-0">
            <td className={rowHead} />
            {products.map((p) => (
              <td key={p.id} className={`${cell} pt-4 pb-2`}>
                <a
                  href={`/api/outbound/${p.id}`}
                  rel="sponsored nofollow noopener"
                  className="inline-block bg-report px-4 py-2.5 text-sm font-bold text-paper no-underline transition-colors duration-150 hover:bg-report-deep"
                >
                  See offer<span className="sr-only">: {p.title}</span>
                </a>
              </td>
            ))}
          </tr>
        </tbody>
      </table>
      <p className="sticky left-0 mt-4 flex flex-wrap gap-x-5 gap-y-1 text-[13px] text-ink-soft">
        <span className="inline-flex items-center gap-1.5">
          <Dot on /> included
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Dot on={false} /> not included
        </span>
        <span>— not stated or not applicable</span>
      </p>
    </div>
  );
}
