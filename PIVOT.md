# Pivot: affiliate site → own micro SaaS sold with Stripe (started 2026-12-12)

Admin decisions (2026-12-12, in chat, pt-PT):
- Stop being an affiliate. Remove everything affiliate: products, tabs, translations, comparisons, FAQ, videos
  (DB, VPS files, Instagram/YouTube via API; TikTok has no delete API → list for manual deletion), clicks,
  conversions, outbound redirect, affiliate webhooks (Digistore24/Hotmart postbacks), Digistore24/Hotmart
  scouts and session, affiliate outreach emails (OutreachEmail rows), affiliate admin pages.
- Delete WITHOUT backup (admin chose "Apagar sem cópia").
- 2026-12-12 later: admin said "Remove tudo da base de dados menos o meu login... Vamos do início". DONE:
  every table truncated except AdminUser/AdminDevice/AdminSession and DoNotContact (opt-outs kept on purpose:
  legal duty not to re-contact; tell the admin). Autopilot paused (AppState autopilot:settings paused:true).
  Business/Lead/Need/SpyReport rows are gone too: prospecting restarts from an empty list.
  VPS: all product MP4s and images deleted. Instagram API delete refused (token lacks instagram_manage_contents);
  list for manual deletion in videos-para-apagar.md (not committed).
- Agents that stay: need-finder (Ideias), spy (refocus on micro SaaS competitors/pricing), prospector +
  osm-businesses (emails now present our own tools; keep the 184k Business rows and Lead rows),
  newsletter (new tools). All other autopilot tasks are removed (incl. supervisor, brain, niche-brief,
  video, faq, translator, comparisons, link-auditor, image-finder, social publishers, scouts).
- Payments: Stripe Checkout (admin already has a Stripe account; admin pastes STRIPE_SECRET_KEY and
  STRIPE_WEBHOOK_SECRET into the VPS .env; Claude never types keys).
- First product: build now the highest-scored approved Need: browser-only skincare/cosmetics expiry
  (PAO) tracker. Free tier + one-time paid unlock via Stripe; license delivered after checkout.
- Keep: domain plainspecx.com, 6-language public site, admin auth/2FA, PWA, newsletter, Supabase + RLS.

## Steps (tick when done; commit + push + deploy after each)
- [x] 1. Delete Instagram/YouTube posts of product videos (one-off script in the web container), note TikTok ids
- [x] 2. Code: remove affiliate modules, routes, pages, agents; new Prisma schema (drop affiliate tables,
        add SaasProduct + Order, RLS on new tables); migration deletes affiliate data
- [x] 3. Stripe: checkout route, webhook (signature check), success page, license token, restore-by-email
- [x] 4. First tool: cosmetics expiry tracker page (/tools/<slug>), free limit, Pro unlock
- [x] 5. Public site rebuild: home sells our tools, product pages, pricing, legal pages (terms/refunds)
- [x] 6. Admin rebuild (pt-PT): orders/revenue KPIs, SaaS products, Ideias, Espião, prospecting, conta
- [x] 7. Refocus spy/need-finder/prospector/newsletter prompts; CLAUDE.md rewrite; tests; deploy

## Resume rule
If this file still has unticked steps, continue from the first unticked one. When all are ticked, stop.
