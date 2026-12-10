---
name: Plainspecx
description: Side-by-side product comparisons in a violet editorial world (lavender paper, aubergine ink, light-to-deep violet), with a sales-led home page that sends qualified clicks to offers.
colors:
  brand: "#7c3aed"
  brand-deep: "#6d28d9"
  brand-darker: "#4c1d95"
  brand-soft: "#ede9fe"
  lilac: "#c4b5fd"
  night: "#1a1030"
  ink: "#1d1433"
  ink-soft: "#5d5378"
  paper: "#faf7ff"
  surface: "#ffffff"
  band: "#f3eefd"
  rule: "#e7e0f6"
  alert: "#b42318" # admin errors only (Atividade), the one colour outside the violet family
  alert-soft: "#fef3f2"
typography:
  display:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.7rem, 6.4vw, 5rem)"
    fontWeight: 800
    lineHeight: 1.02
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.9rem, 3.8vw, 2.9rem)"
    fontWeight: 800
    lineHeight: 1.05
    letterSpacing: "-0.03em"
  title:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 800
    lineHeight: 1.2
  body:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
    fontFeature: "'tnum' 1"
  label:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 600
rounded:
  card: "16px"
  panel: "24px"
  pill: "9999px"
spacing:
  gutter: "20px"
  gutter-wide: "40px"
  section: "96px"
components:
  button-offer:
    backgroundColor: "{colors.brand-deep}"
    textColor: "#ffffff"
    rounded: "{rounded.pill}"
    padding: "10px 20px"
  button-offer-hover:
    backgroundColor: "{colors.brand-darker}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
  chip-active:
    backgroundColor: "{colors.brand-deep}"
    textColor: "#ffffff"
    rounded: "{rounded.pill}"
---

# Design System: Plainspecx

## 1. Overview

**North Star: "The Violet Spec Sheet."** Plainspecx states the facts, names the trade-off and puts one clear button next to every offer. The world is lavender paper, aubergine ink and one violet family from light (#ede9fe) to deep (#4c1d95), with a near-black violet night (#1a1030) for the footer and the admin sidebar. Violet marks action and emphasis; ink carries the reading. Depth is soft and low.

The home page is the sales surface: affiliate disclosure first, a live featured product, a full-width photo band (Unsplash, credited in src/assets/CREDITS.md, never cropped) that drifts against the scroll with its caption card moving the other way, offers with hierarchy, a method band, FAQ and a closing call.

- Lavender paper, aubergine ink, violet for action. Deep violet method band, violet closing panel, night footer.
- The admin (Operate) shares the tokens: dark night sidebar with a sliding violet highlight, light content area, dense tables.

## 2. Colors

- **Violet** (#7c3aed): scrollbar, progress bar, sidebar highlight, video scene backgrounds.
- **Deep Violet** (#6d28d9): primary buttons, active chips, highlighted headline words, focus ring on light ground.
- **Darker Violet** (#4c1d95): hover states, the method band, small emphasis text (sample-data notes).
- **Soft Violet** (#ede9fe) and **Band** (#f3eefd): tinted tiles, image placeholders, selected states.
- **Lilac** (#c4b5fd): check marks on dark bands, "Gestão" label and focus ring on night.
- **Night** (#1a1030): footer and admin sidebar.
- **Ink** (#1d1433) and **Ink Soft** (#5d5378): text. **Paper** (#faf7ff), **Surface** (#ffffff), **Rule** (#e7e0f6): ground, cards, dividers.
- **Charts:** confirmed #5b21b6, pending #a78bfa (validated with the dataviz script; the light series relies on the legend and table view for contrast).

**The One Family Rule.** Only the violet family (with lilac and night) carries colour. No neon, no rainbow gradients, no second hue.

## 3. Typography

Archivo (variable) for everything. Display and headlines are weight 800 with negative tracking and balanced wrapping. Body is 16px at 1.6 leading, measure capped near 60ch. Labels are 13px semibold.

**The Tabular Rule.** Numerals are tabular everywhere (set on body); prices, counts, stats and counters also carry `tabular-nums` explicitly.

## 4. Elevation

Two shadows only: `shadow-soft` (resting cards, buttons) and `shadow-lift` (hover, hero panel). Both are low-opacity violet with offset and blur. No heavy or coloured halos.

## 5. Components

- **Offer button:** deep violet pill, white text, external-link icon. Always an `<a href="/api/outbound/[id]" rel="sponsored nofollow noopener">`.
- **Niche showcase (hero):** tablist for the two niches (arrow keys, Home, End), product pills, real facts, offer link.
- **Offer finder:** category chips (aria-pressed) with counts filter the offers on the client; the first match is a large featured card, the rest compact cards with a stretched title link and a separate offer button.
- **Disclosure:** band above the hero, before any offer.
- **FAQ:** native `details` with a plus that rotates to a minus.
- **Method band:** darker violet, four statements with lilac check marks.
- **Photo band:** `src/assets/hero-workspace.jpg` (credits in `src/assets/CREDITS.md`), width capped by 80svh so the whole photo fits on screen; `Parallax` from `effects.tsx` (transform only, works on touch, static under reduced motion).

## 6. Do's and Don'ts

**Do**
- Show only numbers that come from the database.
- Keep the disclosure above any offer.
- Respect `prefers-reduced-motion`: counters, tilt, fades, parallax, chart growth and the headline rise all stop.
- Keep keyboard focus visible (2px deep-violet outline; lilac on night surfaces).

**Don't**
- Don't invent ratings, reviews, testimonials, user counts, logos, discounts, timers or scarcity.
- Don't write first-person copy or medical claims.
- Don't add gradients beyond the hero's soft violet spotlight and the placeholder tiles.
- Don't nest cards or repeat identical card grids without a featured item.
