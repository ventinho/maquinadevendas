// Frame templates for ImageResponse (Satori): inline styles, flexbox only, every multi-child div is display:flex.
// 1080x1920 for Reels/TikTok. Text stays inside the safe box (platform UI covers the top ~220px, bottom ~420px, right ~140px);
// only backgrounds and decoration bleed into those zones.
import type { CSSProperties, ReactElement, ReactNode } from "react";
import { clip, fitSize, initials } from "./typefit";

export const COLORS = {
  brand: "#7c3aed",
  deep: "#6d28d9",
  darker: "#4c1d95",
  soft: "#ede9fe",
  band: "#f3eefd",
  paper: "#faf7ff",
  ink: "#1d1433",
  inkSoft: "#5d5378",
  lilac: "#c4b5fd",
} as const;

export const SAFE = { left: 80, top: 230, width: 850, height: 1260 } as const;

type Common = { brand: string; section: string; index: number; total: number; productTitle: string };

type Tone = { bg: string; fg: string; sub: string; accent: string; chipBg: string; chipFg: string; track: string; fill: string };

const TONES = {
  // contrast: fg/bg >= 7:1 on light, white on darker 8:1, white on brand 5.7:1 (all AA for text sizes used)
  light: { bg: COLORS.paper, fg: COLORS.ink, sub: COLORS.inkSoft, accent: COLORS.deep, chipBg: COLORS.soft, chipFg: COLORS.darker, track: COLORS.soft, fill: COLORS.deep },
  dark: { bg: COLORS.ink, fg: "#ffffff", sub: COLORS.soft, accent: COLORS.lilac, chipBg: "#3a2a63", chipFg: COLORS.soft, track: "#3a2a63", fill: COLORS.lilac },
  violet: { bg: COLORS.brand, fg: "#ffffff", sub: COLORS.soft, accent: COLORS.lilac, chipBg: COLORS.ink, chipFg: COLORS.paper, track: COLORS.deep, fill: "#ffffff" },
  darker: { bg: COLORS.darker, fg: "#ffffff", sub: COLORS.soft, accent: COLORS.lilac, chipBg: "#5b21b6", chipFg: COLORS.soft, track: "#5b21b6", fill: COLORS.lilac },
} satisfies Record<string, Tone>;
export type ToneName = keyof typeof TONES;

/** Scenes cycle light / dark / violet so neighbouring frames never look alike. */
export const sceneTone = (step: number): ToneName => (["light", "dark", "violet"] as const)[(step - 1) % 3];

const flex = (extra: CSSProperties): CSSProperties => ({ display: "flex", ...extra });

function Circle({ size, x, y, color }: { size: number; x: number; y: number; color: string }) {
  return <div style={flex({ position: "absolute", left: x, top: y, width: size, height: size, borderRadius: size / 2, background: color })} />;
}

function Shell({ tone, decor, children }: { tone: Tone; decor?: ReactElement; children: ReactNode }) {
  return (
    <div style={flex({ position: "relative", width: "100%", height: "100%", background: tone.bg, color: tone.fg, overflow: "hidden" })}>
      {decor}
      <div style={flex({ position: "absolute", left: SAFE.left, top: SAFE.top, width: SAFE.width, height: SAFE.height, flexDirection: "column" })}>{children}</div>
    </div>
  );
}

function Progress({ tone, index, total }: { tone: Tone; index: number; total: number }) {
  return (
    <div style={flex({ width: "100%", height: 10 })}>
      {Array.from({ length: total }, (_, i) => (
        <div key={i} style={flex({ flexGrow: 1, height: 10, borderRadius: 5, marginLeft: i ? 8 : 0, background: i <= index ? tone.fill : tone.track })} />
      ))}
    </div>
  );
}

function Header({ tone, brand, section }: { tone: Tone; brand: string; section: string }) {
  return (
    <div style={flex({ marginTop: 36, justifyContent: "space-between", alignItems: "center" })}>
      <div style={flex({ alignItems: "center", fontSize: 40, fontWeight: 700 })}>
        <div style={flex({ width: 44, height: 44, borderRadius: 12, background: tone === TONES.violet ? COLORS.ink : COLORS.brand, color: tone === TONES.violet ? COLORS.lilac : "#ffffff", alignItems: "center", justifyContent: "center", fontSize: 28, fontWeight: 700, marginRight: 16 })}>
          {initials(brand).slice(0, 1)}
        </div>
        <span>{brand}</span>
      </div>
      <div style={flex({ maxWidth: 480, whiteSpace: "nowrap", padding: "10px 22px", borderRadius: 999, background: tone.chipBg, color: tone.chipFg, fontSize: 32, fontWeight: 700, })}>{clip(section, 20)}</div>
    </div>
  );
}

function Footer({ tone, title }: { tone: Tone; title: string }) {
  return <div style={flex({ marginTop: 40, fontSize: 40, fontWeight: 700, color: tone.sub })}>{clip(title, 32)}</div>;
}

/** Product photo (data URI) or a monogram, filling a w x h card. */
function Visual({ image, title, w, h, tone }: { image?: string; title: string; w: number; h: number; tone: Tone }) {
  if (image) {
    const pad = w < 300 ? 12 : 36;
    return (
      <div style={flex({ width: w, height: h, background: "#ffffff", borderRadius: 48, alignItems: "center", justifyContent: "center", padding: pad })}>
        {/* eslint-disable-next-line @next/next/no-img-element -- rendered by Satori, not the browser */}
        <img src={image} alt="" width={w - pad * 2} height={h - pad * 2} style={{ objectFit: "contain" }} />
      </div>
    );
  }
  const letters = initials(title);
  return (
    <div style={flex({ width: w, height: h, background: tone === TONES.darker ? COLORS.brand : COLORS.soft, borderRadius: 48, alignItems: "center", justifyContent: "center", fontSize: Math.min(w, h) * 0.5, fontWeight: 700, color: tone === TONES.darker ? COLORS.ink : COLORS.darker, letterSpacing: -4 })}>
      {letters}
    </div>
  );
}

export function HookFrame(p: Common & { title: string; hook: string; image?: string; priceLabel?: string | null }): ReactElement {
  const t = TONES.darker;
  const hook = clip(p.hook, 90);
  const size = fitSize(hook, 112, 64, SAFE.width, 3);
  const cardH = 500;
  return (
    <Shell tone={t} decor={<><Circle size={1100} x={420} y={-420} color={COLORS.deep} /><Circle size={520} x={-220} y={1380} color="#5b21b6" /></>}>
      <Progress tone={t} index={p.index} total={p.total} />
      <Header tone={t} brand={p.brand} section={p.section} />
      <div style={flex({ marginTop: 56, fontSize: size, lineHeight: 1.06, fontWeight: 700, letterSpacing: -2, wordBreak: "break-word" })}>{hook}</div>
      <div style={flex({ position: "relative", marginTop: 56, width: SAFE.width, height: cardH, transform: "rotate(-2.5deg)", boxShadow: "0 28px 48px rgba(0,0,0,0.28)", borderRadius: 48 })}>
        <Visual image={p.image} title={p.title} w={SAFE.width} h={cardH} tone={t} />
        {p.priceLabel ? (
          <div style={flex({ position: "absolute", right: 28, bottom: -28, padding: "14px 32px", borderRadius: 999, background: COLORS.lilac, color: COLORS.ink, fontSize: 48, fontWeight: 700 })}>{p.priceLabel}</div>
        ) : null}
      </div>
      <div style={flex({ flexGrow: 1 })} />
      <Footer tone={t} title={p.title} />
    </Shell>
  );
}

export function SceneFrame(p: Common & { headline: string; line: string; step: number; image?: string }): ReactElement {
  const name = sceneTone(p.step);
  const t = TONES[name];
  const num = String(p.step).padStart(2, "0");
  const headline0 = clip(p.headline, 70);
  const line0 = clip(p.line, 110);
  const hs = fitSize(headline0, 100, 60, SAFE.width, 2);
  const ls = fitSize(line0, 56, 44, SAFE.width, 3);
  const headline = <div style={flex({ fontSize: hs, lineHeight: 1.06, fontWeight: 700, letterSpacing: -2, wordBreak: "break-word", color: t.fg })}>{headline0}</div>;
  const line = <div style={flex({ marginTop: 36, fontSize: ls, lineHeight: 1.3, color: t.sub, wordBreak: "break-word" })}>{line0}</div>;

  // Satori mishandles fragments as flex children, so the shared top rows are repeated via this helper.
  const head = [<Progress key="p" tone={t} index={p.index} total={p.total} />, <Header key="h" tone={t} brand={p.brand} section={p.section} />];

  if (name === "light") {
    return (
      <Shell tone={t} decor={<Circle size={900} x={500} y={1100} color={COLORS.band} />}>
        {head}
        <div style={flex({ flexDirection: "column", flexGrow: 1, justifyContent: "center" })}>
          {p.image ? (
            <Visual image={p.image} title={p.productTitle} w={SAFE.width} h={620} tone={t} />
          ) : (
            <div style={flex({ fontSize: 360, lineHeight: 0.9, fontWeight: 700, letterSpacing: -12, color: t.accent })}>{num}</div>
          )}
          <div style={flex({ width: 160, height: 12, borderRadius: 6, background: COLORS.brand, marginTop: 40, marginBottom: 48 })} />
          {headline}
          {line}
        </div>
        <Footer tone={t} title={p.productTitle} />
      </Shell>
    );
  }

  if (name === "dark") {
    return (
      <Shell tone={t} decor={<Circle size={760} x={-380} y={1000} color="#2a1d4d" />}>
        {head}
        <div style={flex({ flexDirection: "column", flexGrow: 1, justifyContent: "center" })}>
          {p.image ? (
            <Visual image={p.image} title={p.productTitle} w={SAFE.width} h={620} tone={t} />
          ) : (
            <div style={flex({ width: 240, height: 240, borderRadius: 64, background: COLORS.brand, color: "#ffffff", alignItems: "center", justifyContent: "center", fontSize: 140, fontWeight: 700, letterSpacing: -6 })}>{num}</div>
          )}
          <div style={flex({ marginTop: 64 })}>{headline}</div>
          <div style={flex({ width: "100%", height: 3, background: "#3f2f6b", marginTop: 44 })} />
          {line}
        </div>
        <Footer tone={t} title={p.productTitle} />
      </Shell>
    );
  }

  // violet: ghost numeral up top, text anchored to the bottom so the two never overlap
  return (
    <Shell tone={t}>
      {head}
      <div style={flex({ flexDirection: "column", flexGrow: 1, justifyContent: "space-between" })}>
        {p.image ? (
          <div style={flex({ marginTop: 56 })}>
            <Visual image={p.image} title={p.productTitle} w={SAFE.width} h={720} tone={t} />
          </div>
        ) : (
          <div style={flex({ marginTop: 56, fontSize: 520, lineHeight: 0.85, fontWeight: 700, letterSpacing: -24, color: COLORS.darker })}>{num}</div>
        )}
        <div style={flex({ flexDirection: "column", marginBottom: 16 })}>
          {headline}
          {line}
        </div>
      </div>
      <Footer tone={t} title={p.productTitle} />
    </Shell>
  );
}

export function CtaFrame(p: Common & { title: string; cta: string; price: string | null; image?: string }): ReactElement {
  const t = TONES.darker;
  const cta = clip(p.cta, 60);
  const size = fitSize(cta, 112, 64, SAFE.width, 3);
  return (
    <Shell tone={t} decor={<><Circle size={1000} x={-300} y={-500} color={COLORS.deep} /><Circle size={640} x={600} y={1250} color="#5b21b6" /></>}>
      <Progress tone={t} index={p.index} total={p.total} />
      <Header tone={t} brand={p.brand} section={p.section} />
      <div style={flex({ flexDirection: "column", flexGrow: 1, justifyContent: "center" })}>
        <div style={flex({ fontSize: size, lineHeight: 1.06, fontWeight: 700, letterSpacing: -2, wordBreak: "break-word" })}>{cta}</div>
        <div style={flex({ marginTop: 56, padding: 28, borderRadius: 40, background: "#ffffff", color: COLORS.ink, alignItems: "center", width: SAFE.width })}>
          <Visual image={p.image} title={p.title} w={200} h={200} tone={TONES.light} />
          <div style={flex({ flexDirection: "column", marginLeft: 32, flexGrow: 1, width: 540 })}>
            <div style={flex({ fontSize: 48, fontWeight: 700, lineHeight: 1.12 })}>{clip(p.title, 44)}</div>
            {p.price ? <div style={flex({ marginTop: 12, fontSize: 60, fontWeight: 700, color: COLORS.deep })}>{p.price}</div> : null}
          </div>
        </div>
        {p.price ? <div style={flex({ marginTop: 24, fontSize: 40, color: COLORS.soft })}>Prices can change.</div> : null}
      </div>
      <div style={flex({ alignSelf: "flex-start", padding: "12px 28px", borderRadius: 999, background: t.chipBg, color: t.chipFg, fontSize: 36, fontWeight: 700 })}>#ad · Affiliate links</div>
    </Shell>
  );
}
