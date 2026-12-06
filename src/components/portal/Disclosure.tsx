import { BRAND } from "@/lib/site";
import { Info } from "./icons";

export function Disclosure() {
  return (
    <aside aria-label="Affiliate disclosure" className="mx-auto max-w-[1320px] px-5 sm:px-10">
      <p className="flex items-start gap-2.5 rounded-xl border border-rule bg-band px-4 py-3 text-[13.5px] leading-snug text-ink">
        <Info className="mt-px shrink-0 text-brand-deep" />
        <span>
          <strong className="font-semibold">Affiliate disclosure:</strong> {BRAND} may earn a commission when a purchase is
          made through links on this page. Commissions never change which products are listed, their order, or the facts
          shown.
        </span>
      </p>
    </aside>
  );
}
