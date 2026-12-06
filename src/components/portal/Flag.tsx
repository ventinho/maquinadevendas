import { useId } from "react";
import type { LOCALE_INFO } from "@/lib/i18n/config";

type Code = (typeof LOCALE_INFO)[keyof typeof LOCALE_INFO]["flag"];

/**
 * Country flags drawn inline (emoji flags render as letters on Windows). Simplified official colours;
 * Spain and Brazil omit the coat of arms and the star band, which are unreadable at 20 px anyway.
 */
export function Flag({ code, className = "" }: { code: Code; className?: string }) {
  const id = useId();
  return (
    <svg viewBox="0 0 21 15" preserveAspectRatio="xMidYMid slice" aria-hidden className={`h-[15px] w-[21px] shrink-0 overflow-hidden rounded-[3px] ring-1 ring-black/10 ${className}`}>
      {code === "gb" && (
        <svg viewBox="0 0 60 30" width="21" height="15" preserveAspectRatio="xMidYMid slice">
          <clipPath id={`${id}t`}>
            <path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z" />
          </clipPath>
          <path d="M0,0 v30 h60 v-30 z" fill="#012169" />
          <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" strokeWidth="6" />
          <path d="M0,0 L60,30 M60,0 L0,30" clipPath={`url(#${id}t)`} stroke="#C8102E" strokeWidth="4" />
          <path d="M30,0 v30 M0,15 h60" stroke="#fff" strokeWidth="10" />
          <path d="M30,0 v30 M0,15 h60" stroke="#C8102E" strokeWidth="6" />
        </svg>
      )}
      {(code === "fr" || code === "it") && (
        <>
          <rect width="7" height="15" fill={code === "fr" ? "#002654" : "#009246"} />
          <rect x="7" width="7" height="15" fill="#fff" />
          <rect x="14" width="7" height="15" fill={code === "fr" ? "#CE1126" : "#CE2B37"} />
        </>
      )}
      {code === "de" && (
        <>
          <rect width="21" height="5" fill="#000" />
          <rect y="5" width="21" height="5" fill="#DD0000" />
          <rect y="10" width="21" height="5" fill="#FFCE00" />
        </>
      )}
      {code === "es" && (
        <>
          <rect width="21" height="15" fill="#AA151B" />
          <rect y="3.75" width="21" height="7.5" fill="#F1BF00" />
        </>
      )}
      {code === "br" && (
        <>
          <rect width="21" height="15" fill="#009C3B" />
          <path d="M10.5 1.8 19 7.5 10.5 13.2 2 7.5z" fill="#FFDF00" />
          <circle cx="10.5" cy="7.5" r="3.4" fill="#002776" />
          <path d="M7.3 6.6c2.2-.5 4.6-.2 6.5.9" stroke="#fff" strokeWidth=".7" fill="none" />
        </>
      )}
    </svg>
  );
}
