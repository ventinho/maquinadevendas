import { BRAND } from "@/lib/site";

export function Disclosure() {
  return (
    <aside aria-label="Affiliate disclosure" className="bg-band">
      <p className="mx-auto max-w-[1440px] px-5 py-2.5 text-[13px] leading-snug sm:px-12">
        <strong className="font-semibold">Affiliate disclosure:</strong> {BRAND} may earn a commission when a purchase is
        made through links on this page. Commissions do not change which products are listed, their order, or the facts
        shown.
      </p>
    </aside>
  );
}
