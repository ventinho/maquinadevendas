---
name: Plainspec
description: Side-by-side product comparisons set as consumer-testing report tables.
colors:
  report-red: "#d7261e"
  report-red-deep: "#a8170f"
  ink: "#111111"
  ink-soft: "#4a4a4a"
  paper: "#ffffff"
  band: "#ededed"
  rule: "#d6d6d6"
typography:
  display:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.5rem, 6vw, 4.5rem)"
    fontWeight: 800
    lineHeight: 0.95
    fontVariation: "'wdth' 75"
  headline:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.25rem, 5vw, 2.75rem)"
    fontWeight: 800
    lineHeight: 1
    fontVariation: "'wdth' 78"
  title:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 800
    lineHeight: 1.25
    fontVariation: "'wdth' 85"
  body:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.375
    fontFeature: "'tnum' 1"
  label:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 600
    lineHeight: 1.375
rounded:
  none: "0px"
  dot: "9999px"
spacing:
  cell-y: "10px"
  cell-x: "12px"
  gutter: "20px"
  gutter-wide: "48px"
components:
  button-offer:
    backgroundColor: "{colors.report-red}"
    textColor: "{colors.paper}"
    rounded: "{rounded.none}"
    padding: "10px 16px"
  button-offer-hover:
    backgroundColor: "{colors.report-red-deep}"
  button-ink:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.none}"
    padding: "8px 16px"
  button-ink-hover:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
  tab:
    textColor: "{colors.ink}"
    padding: "14px 16px"
  tab-hover:
    backgroundColor: "{colors.band}"
  tab-active:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
  disclosure-band:
    backgroundColor: "{colors.band}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    padding: "10px 20px"
  verdict-row:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
---

# Design System: Plainspec

## Overview

**Creative North Star: "The Test Report"**

Every surface reads like a page from a consumer-testing magazine: white newsprint ground, true black ink, and a single report red that marks the masthead and the point of purchase. The table is the hero. Products sit in columns, facts sit in rows, and the trade-off row carries the same weight as the price row. There are no cards, no logos-as-decoration, no stars and no scores.

Density is high and calm. Thin grey rules separate rows; one heavy black rule closes each table header; a solid black verdict row states who each product is for before any spec. Type is a single family, Archivo, used at two widths: condensed and uppercase for headers, normal width for everything a visitor actually reads. Depth comes from ink weight and rule thickness, never from shadow.

The same world carries the future `/admin` back office in an operating register: the same paper, ink, rules and tabular figures at higher density, with red still reserved for the masthead rule and outbound offers.

**Key Characteristics:**
- White paper, near-black ink, one reserved red.
- Archivo condensed uppercase headers over normal-width body.
- Products as columns, facts as rows, verdict row first.
- Filled and empty dots for factual presence; an em dash for not stated.
- Square corners everywhere except the dots.
- Flat: rules and ink fills, no shadows.
- Tabular figures on every number.

## Colors

A newsprint palette: paper and ink do almost all the work, and one red is spent sparingly.

### Primary
- **Report Red** (#d7261e): the 4px masthead rule, the accent word in the wordmark, and the "See offer" outbound buttons. Nowhere else.
- **Report Red Deep** (#a8170f): hover state of the offer button only.

### Neutral
- **Press Ink** (#111111): body text, header rule, active tab fill, the "Best for" verdict row, dots, focus rings, selection, and the ink button.
- **Soft Ink** (#4a4a4a): row labels, product summaries, secondary notes, legend, the em dash for missing values.
- **Newsprint** (#ffffff): the page ground and the sticky row-label column.
- **Disclosure Grey** (#ededed): the affiliate disclosure band, tab hover, loading skeleton blocks, scrollbar track.
- **Row Rule** (#d6d6d6): the 1px rules between table rows and between home sections.

### Named Rules
**The Red Is Money Rule.** Report Red marks the brand masthead and the outbound offer, and nothing else. Hovers, focus, active tabs, selection and emphasis use ink.

**The Ink Does The Work Rule.** Hierarchy comes from ink fill and rule weight (1px grey, 1px ink, 2px ink, 4px red), not from new colors.

## Typography

**Display Font:** Archivo (variable, wdth axis), with ui-sans-serif, system-ui fallback
**Body Font:** Archivo at normal width

**Character:** One family at two widths. The condensed uppercase cut is the magazine headline; the normal width is the measured voice of the facts.

### Hierarchy
- **Display** (800, clamp(2.5rem, 6vw, 4.5rem), 0.95, width 75%, uppercase): the home page headline and the wordmark (28px at the same width).
- **Headline** (800, clamp(2.25rem, 5vw, 2.75rem), 1, width 78%, uppercase): the category title above each table; section names on the home page run at 1.875rem, width 80%.
- **Title** (800, 1.125rem, 1.25, width 85%): product names in the table header columns.
- **Body** (400, 0.875rem in tables, 15px for the scope line, 17px for the home lede, 1.375): table cells and prose; prose capped at 62 to 70ch.
- **Label** (600, 13px): row labels, the disclosure, legends and notes; tab names at 14px semibold with a 12px count beside them.

### Named Rules
**The Two Widths Rule.** Condensed width (75 to 85%) is for headers only and always uppercase except product names; anything read as a sentence stays at normal width and sentence case.

**The Tabular Rule.** Every figure on the site uses tabular numerals (set globally on body).

## Layout

A single 1440px column with 20px gutters on mobile and 48px from the small breakpoint up. Each category page stacks the masthead, the disclosure band, the tab strip, a title block (title and one-line scope left, ordering note right), then the comparison table. The table scrolls sideways inside its own container with a thin ink-on-grey scrollbar; the row-label column stays sticky at 144px (208px from sm). Product columns are at least 208px wide; cells pad 10px by 12px. On mobile a short note tells the reader to scroll sideways. The home page is a headline, a lede, and a two-column ruled list of sections.

## Elevation & Depth

Completely flat. There are no shadows anywhere. Depth and grouping come from ink: a solid black verdict row, a solid black active tab, and a graded set of rules.

### Named Rules
**The Rules Not Shadows Rule.** Separate with a rule, emphasise with an ink fill. A shadow is never the answer.

## Shapes

Square corners on every rectangle: buttons, tabs, bands and table cells. The single round form is the 11px feature dot, drawn with a 1.5px ink stroke, filled for included and empty for not included.

## Components

### Buttons
- **Shape:** square (0px).
- **Offer:** Report Red fill, white 14px bold label "See offer", 10px by 16px padding; sits alone in the last table row. Always links through the tracked outbound route with sponsored rel.
- **Offer hover:** deepens to Report Red Deep over 150ms.
- **Ink:** black fill with a 2px black border, white bold label; hover inverts to paper with ink text. Used for navigation calls to action, never for offers.

### Navigation
- **Masthead:** wordmark left (condensed uppercase, accent word in red), niche links right at 14px; current niche is bold and underlined; closed by a 4px red rule.
- **Category tabs:** a horizontally scrolling strip of links (each a real `?tab=` URL) on a 1px ink baseline. Label 14px semibold with the item count beside it at 12px. Hover fills Disclosure Grey; the active tab fills ink with paper text.

### Disclosure Band
A full-width Disclosure Grey band directly under the masthead, 13px text with a semibold "Affiliate disclosure:" lead. It always precedes the tabs and the table.

### Comparison Table (signature)
Products as columns, facts as rows. A 2px ink rule under the product header (name in title type, summary in soft ink). The first body row is the "Best for" verdict, black with white semibold text. Spec rows follow with 1px grey rules; booleans render as dots, missing values as a soft-ink em dash. Strengths and Trade-offs rows use plain bullets; the Trade-offs label is set in full ink so it does not recede. The last row holds the offer buttons, and a legend explains the dots and the dash.

## Do's and Don'ts

### Do:
- **Do** open every table with the black "Best for" verdict row and close it with the offer row.
- **Do** mark factual presence with filled and empty 11px dots and missing facts with an em dash, with a legend under the table.
- **Do** use ink (#111111) for focus rings (2px outline, 2px offset), hovers on non-offer controls, and the active tab.
- **Do** keep the disclosure band above any tab, table or offer.
- **Do** use tabular numerals for prices, counts, rates and costs, including in the admin.

### Don't:
- **Don't** use Report Red outside the masthead rule, the wordmark accent and the offer buttons.
- **Don't** add shadows, rounded rectangles, gradients or card grids.
- **Don't** add star ratings, scores, logos as decoration, or badges that imply testing that did not happen.
- **Don't** set sentences in the condensed width or in uppercase.
