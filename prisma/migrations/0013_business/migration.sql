-- Businesses copied from OpenStreetMap extracts for the prospector
CREATE TABLE "Business" (
    "id" TEXT NOT NULL,
    "ref" TEXT NOT NULL,
    "country" TEXT NOT NULL,
    "city" TEXT,
    "name" TEXT NOT NULL,
    "website" TEXT NOT NULL,
    "domain" TEXT NOT NULL,
    "email" TEXT,
    "category" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Business_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Business_ref_key" ON "Business"("ref");
CREATE INDEX "Business_country_idx" ON "Business"("country");
CREATE INDEX "Business_domain_idx" ON "Business"("domain");
ALTER TABLE "Business" ENABLE ROW LEVEL SECURITY;
