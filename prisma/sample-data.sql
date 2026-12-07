-- SAMPLE DATA FOR LOCAL PREVIEW ONLY. Fictional products, example.com links. Never load in production.
-- Load:   docker compose -f docker-compose.yml -f docker-compose.local.yml exec -T db psql -U affiliate_admin -d affiliate_engine < prisma/sample-data.sql
-- Remove: DELETE FROM "AgentRun" WHERE id LIKE 'sample_%'; DELETE FROM "ConversionWebhook" WHERE "externalOrderId" LIKE 'sample_%';
--         DELETE FROM "Product" WHERE id LIKE 'sample_%'; DELETE FROM "CategoryTab" WHERE id LIKE 'sample_%';

BEGIN;
DELETE FROM "AgentRun" WHERE id LIKE 'sample_%';
DELETE FROM "ConversionWebhook" WHERE "externalOrderId" LIKE 'sample_%';
DELETE FROM "Product" WHERE id LIKE 'sample_%';
DELETE FROM "CategoryTab" WHERE id LIKE 'sample_%';

INSERT INTO "CategoryTab" (id, niche, slug, name, "sortOrder") VALUES
  ('sample_t_crm',  'B2B_SAAS', 'crm',        'CRM',        1),
  ('sample_t_acc',  'B2B_SAAS', 'accounting', 'Accounting', 2),
  ('sample_t_host', 'B2B_SAAS', 'hosting',    'Hosting',    3),
  ('sample_t_auto', 'B2B_SAAS', 'automation', 'Automation', 4),
  ('sample_t_vitc', 'WOMENS_WELLNESS', 'vitamin-c-serums', 'Vitamin C serums', 1),
  ('sample_t_spf',  'WOMENS_WELLNESS', 'sunscreen',        'Daily sunscreen',  2),
  ('sample_t_carry','WOMENS_WELLNESS', 'baby-carriers',    'Baby carriers',    3);

INSERT INTO "Product" (id, niche, "tabId", slug, title, summary, "bestFor", "specsJson", "prosJson", "consJson", "affiliateUrl", network, "utmSource", "utmCampaign", status, "publishedAt", "updatedAt") VALUES
('sample_p1','B2B_SAAS','sample_t_crm','pipeline-one','Pipeline One','A lightweight pipeline tracker with a free tier for very small teams.','Solo founders starting a sales pipeline',
 '[{"label": "Starting price", "value": "$0"}, {"label": "Paid plan", "value": "$9 / seat / month"}, {"label": "Free plan", "value": true}, {"label": "Email sequences", "value": false}, {"label": "Native invoicing", "value": false}, {"label": "Seat limit (free)", "value": "2"}]',
 '["Free for up to two seats","Set up in under an hour"]','["No email sequences on the free plan","Basic reporting only"]','https://example.com/pipeline-one','PartnerStack','plainspecx','crm','PUBLISHED',now(),now()),
('sample_p2','B2B_SAAS','sample_t_crm','relay-crm','Relay CRM','An inbox-first CRM that logs email threads to deals automatically.','Sales teams that live in Gmail',
 '[{"label": "Starting price", "value": "$12 / seat / month"}, {"label": "Paid plan", "value": "$12 / seat / month"}, {"label": "Free plan", "value": false}, {"label": "Email sequences", "value": true}, {"label": "Native invoicing", "value": false}, {"label": "Seat limit (free)", "value": "—"}]',
 '["Gmail sidebar logs threads to deals","Sequences included on every plan"]','["Pipeline reports require the top tier","No free plan, 14-day trial only"]','https://example.com/relay','PartnerStack','plainspecx','crm','PUBLISHED',now(),now()),
('sample_p3','B2B_SAAS','sample_t_crm','northdesk','Northdesk','A CRM that combines deals and client projects in one workspace.','Agencies tracking client projects after the sale',
 '[{"label": "Starting price", "value": "$18 / seat / month"}, {"label": "Paid plan", "value": "$18 / seat / month"}, {"label": "Free plan", "value": false}, {"label": "Email sequences", "value": true}, {"label": "Native invoicing", "value": false}, {"label": "Seat limit (free)", "value": "—"}]',
 '["Deals turn into projects without re-entry","Client portal included"]','["Steeper setup than simpler CRMs","Mobile app lags the web app"]','https://example.com/northdesk','Impact','plainspecx','crm','PUBLISHED',now(),now()),
('sample_p4','B2B_SAAS','sample_t_crm','ledgerly-sales','Ledgerly Sales','A CRM bundled with quoting and invoicing for service businesses.','Teams that invoice straight from closed deals',
 '[{"label": "Starting price", "value": "$0"}, {"label": "Paid plan", "value": "$25 / seat / month"}, {"label": "Free plan", "value": true}, {"label": "Email sequences", "value": false}, {"label": "Native invoicing", "value": true}, {"label": "Seat limit (free)", "value": "1"}]',
 '["Quotes and invoices from the deal record","PayPal and card payments built in"]','["Fewer native integrations than rivals","Free plan limited to one seat"]','https://example.com/ledgerly','Impact','plainspecx','crm','PUBLISHED',now(),now()),

('sample_p5','B2B_SAAS','sample_t_acc','tallybook','Tallybook','Double-entry bookkeeping with bank feeds for freelancers and micro-businesses.','Freelancers who want bank feeds without an accountant',
 '[{"label": "Starting price", "value": "$8 / month"}, {"label": "Bank feeds", "value": true}, {"label": "Multi-currency", "value": false}, {"label": "Payroll", "value": false}, {"label": "Users included", "value": "1"}]',
 '["Bank feeds on the cheapest plan","Clean receipt capture app"]','["No multi-currency support","Single user on base plan"]','https://example.com/tallybook','Digistore24','plainspecx','accounting','PUBLISHED',now(),now()),
('sample_p6','B2B_SAAS','sample_t_acc','fieldledger','Fieldledger','Accounting with multi-currency and payroll add-ons for growing teams.','Small companies invoicing in several currencies',
 '[{"label": "Starting price", "value": "$22 / month"}, {"label": "Bank feeds", "value": true}, {"label": "Multi-currency", "value": true}, {"label": "Payroll", "value": true}, {"label": "Users included", "value": "3"}]',
 '["Multi-currency on every plan","Payroll add-on in 20 countries"]','["Payroll costs extra per employee","Interface takes time to learn"]','https://example.com/fieldledger','Rakuten','plainspecx','accounting','PUBLISHED',now(),now()),
('sample_p7','B2B_SAAS','sample_t_acc','sumright','Sumright','Invoicing-first accounting with automatic payment reminders.','Service businesses chasing late invoices',
 '[{"label": "Starting price", "value": "$15 / month"}, {"label": "Bank feeds", "value": true}, {"label": "Multi-currency", "value": true}, {"label": "Payroll", "value": false}, {"label": "Users included", "value": "2"}]',
 '["Automatic late-payment reminders","Accepts PayPal on invoices"]','["No payroll","Reports are basic"]','https://example.com/sumright','PartnerStack','plainspecx','accounting','PUBLISHED',now(),now()),

('sample_p8','B2B_SAAS','sample_t_host','harbor-host','Harbor Host','Managed WordPress hosting with daily backups and staging.','Small business sites on WordPress',
 '[{"label": "Starting price", "value": "$11 / month"}, {"label": "Free SSL", "value": true}, {"label": "Daily backups", "value": true}, {"label": "Staging site", "value": true}, {"label": "Storage", "value": "20 GB"}]',
 '["Staging on the entry plan","Restores from the dashboard"]','["Renewal price higher than first term","WordPress only"]','https://example.com/harbor','Impact','plainspecx','hosting','PUBLISHED',now(),now()),
('sample_p9','B2B_SAAS','sample_t_host','kitebox','Kitebox','Cloud VPS hosting with hourly billing and a simple control panel.','Developers who want root access without complexity',
 '[{"label": "Starting price", "value": "$5 / month"}, {"label": "Free SSL", "value": true}, {"label": "Daily backups", "value": false}, {"label": "Staging site", "value": false}, {"label": "Storage", "value": "25 GB SSD"}]',
 '["Hourly billing","Full root access"]','["Backups cost extra","You manage the server yourself"]','https://example.com/kitebox','CJ','plainspecx','hosting','PUBLISHED',now(),now()),

('sample_p10','B2B_SAAS','sample_t_auto','chainwork','Chainwork','No-code automation between web apps with a visual builder.','Operators connecting apps without code',
 '[{"label": "Starting price", "value": "$0"}, {"label": "Tasks per month (free)", "value": "750"}, {"label": "Multi-step flows", "value": true}, {"label": "Self-hosting", "value": false}]',
 '["Large app directory","Visual multi-step builder"]','["Task limits grow costly at volume","No self-hosted option"]','https://example.com/chainwork','PartnerStack','plainspecx','automation','PUBLISHED',now(),now()),
('sample_p11','B2B_SAAS','sample_t_auto','relayflow','Relayflow','Open-source workflow automation with an optional cloud plan.','Technical teams that want to self-host',
 '[{"label": "Starting price", "value": "$0 self-hosted"}, {"label": "Tasks per month (free)", "value": "Unlimited self-hosted"}, {"label": "Multi-step flows", "value": true}, {"label": "Self-hosting", "value": true}]',
 '["Self-host for free","Code steps when needed"]','["Self-hosting needs maintenance","Smaller app directory"]','https://example.com/relayflow','Digistore24','plainspecx','automation','PUBLISHED',now(),now()),

('sample_p12','WOMENS_WELLNESS','sample_t_vitc','clearday-c15','Clearday C15 Serum','A water-based serum with 15% L-ascorbic acid and ferulic acid.','Normal to oily skin tolerating strong vitamin C',
 '[{"label": "Vitamin C form", "value": "L-ascorbic acid"}, {"label": "Concentration", "value": "15%"}, {"label": "Fragrance-free", "value": true}, {"label": "pH", "value": "3.2"}, {"label": "Size", "value": "30 ml"}]',
 '["Studied form of vitamin C","Fragrance-free"]','["Low pH may sting sensitive skin","Oxidises within about three months of opening"]','https://example.com/clearday','Impact','plainspecx','vitamin-c','PUBLISHED',now(),now()),
('sample_p13','WOMENS_WELLNESS','sample_t_vitc','soft-dawn-c','Soft Dawn Vitamin C','A gentle serum using a stable vitamin C derivative at 10%.','Sensitive skin new to vitamin C',
 '[{"label": "Vitamin C form", "value": "Sodium ascorbyl phosphate"}, {"label": "Concentration", "value": "10%"}, {"label": "Fragrance-free", "value": true}, {"label": "pH", "value": "6.0"}, {"label": "Size", "value": "30 ml"}]',
 '["Gentle near-neutral pH","Stable once opened"]','["Derivative may act more slowly than L-ascorbic acid","Higher price per ml"]','https://example.com/softdawn','Rakuten','plainspecx','vitamin-c','PUBLISHED',now(),now()),
('sample_p14','WOMENS_WELLNESS','sample_t_vitc','brightline-20','Brightline 20','A high-strength 20% L-ascorbic acid serum with vitamin E.','Experienced users wanting a high concentration',
 '[{"label": "Vitamin C form", "value": "L-ascorbic acid"}, {"label": "Concentration", "value": "20%"}, {"label": "Fragrance-free", "value": false}, {"label": "pH", "value": "3.0"}, {"label": "Size", "value": "15 ml"}]',
 '["High concentration","Includes vitamin E"]','["Contains fragrance","Small bottle for the price"]','https://example.com/brightline','CJ','plainspecx','vitamin-c','PUBLISHED',now(),now()),

('sample_p15','WOMENS_WELLNESS','sample_t_spf','daylayer-50','Daylayer SPF 50','A lightweight chemical sunscreen fluid that dries clear.','Daily wear under makeup',
 '[{"label": "SPF", "value": "50"}, {"label": "Filter type", "value": "Chemical"}, {"label": "White cast", "value": false}, {"label": "Fragrance-free", "value": true}, {"label": "Size", "value": "50 ml"}]',
 '["No white cast","Sits well under makeup"]','["Chemical filters can irritate some eyes","Needs reapplying every two hours outdoors"]','https://example.com/daylayer','Impact','plainspecx','spf','PUBLISHED',now(),now()),
('sample_p16','WOMENS_WELLNESS','sample_t_spf','mineral-veil','Mineral Veil SPF 30','A zinc oxide mineral sunscreen with a light tint.','Sensitive or reactive skin',
 '[{"label": "SPF", "value": "30"}, {"label": "Filter type", "value": "Mineral (zinc oxide)"}, {"label": "White cast", "value": false}, {"label": "Fragrance-free", "value": true}, {"label": "Size", "value": "40 ml"}]',
 '["Mineral filter suits reactive skin","Tint offsets white cast"]','["Tint shade range is narrow","Lower SPF than rivals"]','https://example.com/mineralveil','Rakuten','plainspecx','spf','PUBLISHED',now(),now()),

('sample_p17','WOMENS_WELLNESS','sample_t_carry','nestwrap','Nestwrap Carrier','A soft structured carrier with an adjustable seat for newborns.','Newborn to toddler carrying with one carrier',
 '[{"label": "Weight range", "value": "3.5–20 kg"}, {"label": "Carry positions", "value": "4"}, {"label": "Newborn insert needed", "value": false}, {"label": "Machine washable", "value": true}]',
 '["No newborn insert needed","Four carry positions"]','["Warm in hot weather","Buckles take practice"]','https://example.com/nestwrap','Impact','plainspecx','carriers','PUBLISHED',now(),now()),
('sample_p18','WOMENS_WELLNESS','sample_t_carry','airloop-mesh','Airloop Mesh','A lightweight mesh carrier designed for warm climates.','Parents in hot climates or summer use',
 '[{"label": "Weight range", "value": "3.2–15 kg"}, {"label": "Carry positions", "value": "3"}, {"label": "Newborn insert needed", "value": true}, {"label": "Machine washable", "value": true}]',
 '["Breathable mesh panels","Folds small"]','["Separate insert needed for newborns","Lower weight limit"]','https://example.com/airloop','CJ','plainspecx','carriers','PUBLISHED',now(),now());
-- Fictional activity over the last 120 days so the /admin dashboard has figures to show.
INSERT INTO "ClickEvent" (id, "productId", niche, "tabSlug", "createdAt")
SELECT 'sample_c' || p.id || '_' || g, p.id, p.niche, t.slug, now() - (random() * interval '120 days')
FROM "Product" p JOIN "CategoryTab" t ON t.id = p."tabId", generate_series(1, 40 + (abs(hashtext(p.id)) % 160)) g
WHERE p.id LIKE 'sample_%';

INSERT INTO "ConversionWebhook" (id, "productId", network, "externalOrderId", "rawPayload", "commissionUsd", status, "createdAt")
SELECT 'sample_w' || c.id, c."productId", p.network, 'sample_' || c.id, '{"sample": true}', round((8 + random() * 60)::numeric, 2),
       CASE WHEN c."createdAt" > now() - interval '14 days' THEN 'pending' ELSE 'confirmed' END, c."createdAt" + interval '2 hours'
FROM "ClickEvent" c JOIN "Product" p ON p.id = c."productId"
WHERE c.id LIKE 'sample_c%' AND random() < 0.035;

UPDATE "Product" p SET
  "clicksCount" = (SELECT count(*) FROM "ClickEvent" c WHERE c."productId" = p.id),
  "conversionsCount" = (SELECT count(*) FROM "ConversionWebhook" w WHERE w."productId" = p.id),
  "revenueUsd" = coalesce((SELECT sum("commissionUsd") FROM "ConversionWebhook" w WHERE w."productId" = p.id), 0)
WHERE p.id LIKE 'sample_%';

INSERT INTO "AgentRun" (id, "agentName", niche, "actionType", "productId", "modelUsed", "inputTokens", "outputTokens", "estimatedCostUsd", "durationMs", status, "logSummary", "errorMessage", "createdAt")
SELECT 'sample_r' || g,
       (ARRAY['catalog-enricher','tab-classifier','comparison-writer'])[1 + g % 3],
       (ARRAY['B2B_SAAS','WOMENS_WELLNESS'])[1 + g % 2]::"Niche",
       (ARRAY['enrich_product','assign_tab','write_comparison'])[1 + g % 3],
       'sample_p' || (1 + g % 18),
       CASE WHEN g % 3 = 2 THEN 'claude-sonnet-4-6' ELSE 'claude-haiku-4-5' END,
       900 + (g * 137) % 4000, 200 + (g * 89) % 1800,
       CASE WHEN g % 3 = 2 THEN round(((900 + (g * 137) % 4000) * 3 + (200 + (g * 89) % 1800) * 15) / 1e6, 6)
            ELSE round(((900 + (g * 137) % 4000) * 1 + (200 + (g * 89) % 1800) * 5) / 1e6, 6) END,
       800 + (g * 211) % 9000,
       CASE WHEN g % 17 = 0 THEN 'FAILED' ELSE 'SUCCESS' END::"RunStatus",
       'Sample run: structured fields for sample product ' || (1 + g % 18),
       CASE WHEN g % 17 = 0 THEN 'Output failed zod validation: specs[2].value missing' END,
       now() - (g * interval '19 hours')
FROM generate_series(1, 140) g;
COMMIT;
