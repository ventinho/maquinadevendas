---
name: Plainspec
description: Side-by-side product comparisons in a warm orange editorial world, with a sales-led home page that sends qualified clicks to offers.
colors:
  brand: "#ea580c"
  brand-deep: "#c2410c"
  brand-darker: "#9a3412"
  brand-soft: "#ffe2cc"
  amber: "#fbbf24"
  ink: "#2a1a10"
  ink-soft: "#6b5446"
  paper: "#fffaf5"
  surface: "#ffffff"
  band: "#fff0e3"
  rule: "#f0dccb"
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

# Design System: Plainspec

## 1. Overview

**Creative North Star: "The Warm Spec Sheet"**

Plainspec is a comparison portal that behaves like a good salesperson without the pressure: it states the facts, names the trade-off, and puts one clear button next to every offer. The world is warm paper, brown ink and one orange family. Orange marks action and emphasis; brown ink carries the reading. Depth is soft and low.

The home page is the sales surface. It sells the products by making the comparisons trustworthy: affiliate disclosure first, a live featured product, offers with hierarchy (one large, the rest compact), and a method section that explains why the order is never sold.

**Key Characteristics:**
- Cream paper ground, brown ink, orange for action. Dark orange band for the trust section, orange panel for the closing call.
- Pill buttons and chips, 16px and 24px rounded containers, soft low shadows.
- Archivo throughout, heavy and tightly tracked for headings, normal weight for reading.
- Interactivity that informs: niche switcher, category filter, counters, tilt, progress, sticky mobile call.

## 2. Colors

- **Brand Orange** (#ea580c): scrollbar, progress bar, focus-adjacent accents.
- **Deep Orange** (#c2410c): primary buttons, active chips, highlighted headline words, prices emphasis.
- **Darker Orange** (#9a3412): hover states, the method band, small emphasis text (sample-data notes).
- **Soft Orange** (#ffe2cc) and **Band** (#fff0e3): tinted tiles, image placeholders, selected states.
- **Amber** (#fbbf24): check marks on the dark band only.
- **Ink** (#2a1a10) and **Ink Soft** (#6b5446): text. **Paper** (#fffaf5), **Surface** (#ffffff), **Rule** (#f0dccb): ground, cards, dividers.

**The One Family Rule.** Only the orange family and amber carry colour. No purple, no neon, no second hue.

## 3. Typography

Archivo (variable) for everything. Display and headlines are weight 800 with negative tracking and balanced wrapping. Body is 16px at 1.6 leading, measure capped near 60ch. Labels are 13px semibold.

**The Tabular Rule.** Numerals are tabular everywhere (set on body); prices, counts, stats and counters also carry `tabular-nums` explicitly.

## 4. Elevation

Two shadows only: `shadow-soft` (resting cards, buttons) and `shadow-lift` (hover, hero panel). Both are low-opacity warm brown with offset and blur. No heavy or coloured halos.

## 5. Components

- **Offer button:** deep orange pill, white text, external-link icon. Always an `<a href="/api/outbound/[id]" rel="sponsored nofollow noopener">`.
- **Niche showcase (hero):** tablist for the two niches (arrow keys, Home, End), product pills, real facts, offer link.
- **Offer finder:** category chips (aria-pressed) with counts filter the offers on the client; the first match is a large featured card, the rest compact cards with a stretched title link and a separate offer button.
- **Disclosure:** band above the hero, before any offer.
- **FAQ:** native `details` with a plus that rotates to a minus.
- **Method band:** dark orange, four statements with amber check marks.

## 6. Do's and Don'ts

**Do**
- Show only numbers that come from the database.
- Keep the disclosure above any offer.
- Respect `prefers-reduced-motion`: counters, tilt, fades and the headline rise all stop.
- Keep keyboard focus visible (2px deep-orange outline).

**Don't**
- Don't invent ratings, reviews, testimonials, user counts, logos, discounts, timers or scarcity.
- Don't write first-person copy or medical claims.
- Don't add gradients beyond the hero's soft warm spotlight and the placeholder tiles.
- Don't nest cards or repeat identical card grids without a featured item.
