-- Supabase exposes the public schema through its REST API (anon key is public).
-- RLS with no policies blocks that API; the app connects as the table owner, which bypasses RLS.
ALTER TABLE "CategoryTab" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Product" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ClickEvent" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ConversionWebhook" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "AgentRun" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "_prisma_migrations" ENABLE ROW LEVEL SECURITY;
