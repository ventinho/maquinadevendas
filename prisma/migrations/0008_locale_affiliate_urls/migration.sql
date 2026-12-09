-- Per-locale affiliate links ({ "fr": "https://..." }); falls back to affiliateUrl.
ALTER TABLE "Product" ADD COLUMN "affiliateUrls" JSONB NOT NULL DEFAULT '{}';
