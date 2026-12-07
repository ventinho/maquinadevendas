# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **b2b-saas:** founders and operators of small businesses choosing software (AI, productivity, hosting, accounting, automation). They arrive mid-evaluation, usually from search, wanting to narrow a shortlist fast. (Confirmed by user.)
- **womens-wellness:** women researching skincare, wellness, practical motherhood, beauty and organisation products by ingredient and use case before buying. (Confirmed by user.)

## Product Purpose

An anonymous affiliate comparison portal. It turns category research into a short, objective comparison per category tab and sends the visitor to the offer through a tracked outbound link. Success is a qualified outbound click that later converts; revenue comes from affiliate commissions.

## Positioning

Utility over personality: objective, third-person comparisons with specs, pros and cons, and "best for" fit, organised by category tabs. No influencer voice, no personal testing claims, social presence limited to faceless product videos (Instagram Reels, TikTok) with an affiliate disclosure in every caption.

## Operating Context

- Two isolated niches under one neutral umbrella brand, each at `/[niche]` (`b2b-saas`, `womens-wellness`), with category tabs synced to `?tab=slug`.
- Offers link out via `/api/outbound/[id]` (click tracking + UTMs).
- Catalog lives in PostgreSQL; products are drafted by AI agents and published from `/admin`.
- Copy is native US/UK English.

## Capabilities and Constraints

- Next.js 16 App Router, Tailwind 4, Prisma/PostgreSQL 16, Docker on a Contabo VPS.
- Affiliate disclosure must be visible before any offer or comparison.
- No first-person copy ("I tested", "my skin"), no hype, no medical or curative claims in womens-wellness.
- Brand name: **Plainspecx** (domain plainspecx.com), kept in one config constant (`BRAND` in `src/lib/site.ts`).

## Brand Commitments

- One neutral umbrella brand covering both niches (confirmed by user). Anonymous: no faces, founders, or personal brand.

## Evidence on Hand

- No real products or affiliate links yet. Sample seed data is for local preview only and must not ship as real content.
- No ratings, reviews, testimonials, user counts or press exist; never fabricate them.

## Product Principles

1. The comparison is the product: every page should help a visitor decide in minutes.
2. Honesty is the conversion mechanism: disclosure first, real cons for every product, no invented proof.
3. Anonymous and objective: third person, facts that can be verified.
4. Each niche feels native to its reader while sharing one trustworthy frame.
