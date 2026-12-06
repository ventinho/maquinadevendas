const usd2 = new Intl.NumberFormat("pt-PT", { style: "currency", currency: "USD", minimumFractionDigits: 2 });
const usd4 = new Intl.NumberFormat("pt-PT", { style: "currency", currency: "USD", minimumFractionDigits: 4 });
const int = new Intl.NumberFormat("pt-PT");
const pct = new Intl.NumberFormat("pt-PT", { style: "percent", minimumFractionDigits: 1, maximumFractionDigits: 1 });

/** Money in USD; sub-cent amounts (AI token costs) keep four decimals so they do not read as $0.00. */
export const formatUsd = (n: number) => (n !== 0 && Math.abs(n) < 0.01 ? usd4 : usd2).format(n);
export const formatInt = (n: number) => int.format(n);
/** Ratio (0.034) as a percent; null means "not computable" (division by zero). */
export const formatPct = (n: number | null) => (n === null ? "—" : pct.format(n));
export const formatDateTime = (d: Date) => `${d.toISOString().slice(0, 16).replace("T", " ")} UTC`;
export const formatDate = (d: Date) => d.toISOString().slice(0, 10);
export const formatMs = (ms: number) => (ms < 1000 ? `${ms} ms` : `${(ms / 1000).toFixed(1).replace(".", ",")} s`);
