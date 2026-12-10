-- Pinterest publishing was removed
ALTER TABLE "Product" DROP COLUMN IF EXISTS "pinterestPinId", DROP COLUMN IF EXISTS "pinterestPublishedAt";
