-- CreateEnum
CREATE TYPE "VideoStatus" AS ENUM ('RENDERED', 'FAILED');

-- CreateTable
CREATE TABLE "ProductVideo" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "status" "VideoStatus" NOT NULL,
    "scriptJson" JSONB NOT NULL,
    "caption" TEXT NOT NULL,
    "fileName" TEXT,
    "durationSec" DOUBLE PRECISION,
    "errorMessage" TEXT,
    "instagramMediaId" TEXT,
    "instagramPublishedAt" TIMESTAMP(3),
    "tiktokPublishId" TEXT,
    "tiktokPublishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProductVideo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AppState" (
    "key" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AppState_pkey" PRIMARY KEY ("key")
);

-- CreateIndex
CREATE INDEX "ProductVideo_productId_createdAt_idx" ON "ProductVideo"("productId", "createdAt");

-- AddForeignKey
ALTER TABLE "ProductVideo" ADD CONSTRAINT "ProductVideo_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;


-- Supabase: block the public REST API on the new tables (the app connects as owner).
ALTER TABLE "ProductVideo" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "AppState" ENABLE ROW LEVEL SECURITY;
