import { BRAND } from "@/lib/site";
import type { Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { fmt } from "@/lib/i18n/format";
import { Info } from "./icons";

export function Disclosure({ locale }: { locale: Locale }) {
  const t = getMessages(locale).disclosure;
  return (
    <aside aria-label={t.label} className="mx-auto max-w-[1320px] px-5 sm:px-10">
      <p className="flex items-start gap-2.5 rounded-xl border border-rule bg-band px-4 py-3 text-[13.5px] leading-snug text-ink">
        <Info className="mt-px shrink-0 text-brand-deep" />
        <span>
          <strong className="font-semibold">{t.title}</strong> {fmt(t.body, { brand: BRAND })}
        </span>
      </p>
    </aside>
  );
}
