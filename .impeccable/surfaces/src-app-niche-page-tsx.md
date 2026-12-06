---
version: 1
slug: "src-app-niche-page-tsx"
primary_target: "src/app/[niche]/page.tsx"
related_targets: ["src/app/page.tsx"]
---

## Scope

Public comparison portal `/[niche]` (b2b-saas, womens-wellness), category tabs synced to `?tab=slug`, plus the root `/` niche index in the same frame. Visitor mode: Read (the visitor understands a category, then acts on one offer).

## Audience and job

Small-business operators choosing software; women researching skincare/wellness by ingredient. Job: narrow a category to one product in minutes. Action: a tracked outbound click via `/api/outbound/[id]`. Constraints: disclosure visible before any comparison; no ratings, reviews or scores exist, so none are shown; third person only.

## Direction contract

THESIS: The category tab opens straight onto a test report: products as columns, facts as rows, the trade-off row as honest as the price row. Refuses the review-site card grid with logos, stars and blue buttons.

OWN-WORLD: Consumer-testing magazine tables. White newsprint ground, true black ink, one report red (#D7261E) used only for the masthead rule and offer buttons, light grey (#EDEDED) disclosure band. Archivo, condensed and uppercase for headers, normal width for body. Filled and empty dots mark factual feature presence. Thin grey row rules, heavy black header rule, black "Best for" verdict row.

STORY: The visitor sees the disclosure, picks a category tab, reads one table top to bottom, sees each product's real trade-off, and clicks the offer that fits.

FIRST VIEWPORT: Masthead with a 4px red rule and the niche switch on the right; grey disclosure band; black-active tab strip with item counts; condensed uppercase category title with a one-line scope; the comparison table starting above the fold with the black "Best for" verdict row first and "See offer" buttons in the last row.

FORM: Test Report Tables, position 1 on the ordered grounded list (taken as IMPECCABLE'S PICK). seed:8da1bac8100cd55a

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Unresolved

- Final brand name (provisional "Plainspec").
- Product sort order: alphabetical until a price field exists.
