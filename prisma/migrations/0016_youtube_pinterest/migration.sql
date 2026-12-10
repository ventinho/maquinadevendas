-- Publish tracking for the YouTube Shorts and Pinterest agents
ALTER TABLE "ProductVideo" ADD COLUMN "youtubeVideoId" TEXT, ADD COLUMN "youtubePublishedAt" TIMESTAMP(3);
ALTER TABLE "Product" ADD COLUMN "pinterestPinId" TEXT, ADD COLUMN "pinterestPublishedAt" TIMESTAMP(3);
