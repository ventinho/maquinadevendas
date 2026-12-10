-- Big countries are imported per Geofabrik sub-region
ALTER TABLE "Business" ADD COLUMN "region" TEXT NOT NULL DEFAULT '';
UPDATE "Business" SET "region" = 'europe/united-kingdom' WHERE "country" = 'united kingdom';
INSERT INTO "AppState" ("key", "value", "updatedAt")
  SELECT 'osm:imported:europe/united-kingdom', "value", CURRENT_TIMESTAMP FROM "AppState" WHERE "key" = 'osm:imported:united kingdom'
  ON CONFLICT ("key") DO NOTHING;
CREATE INDEX "Business_region_idx" ON "Business"("region");
