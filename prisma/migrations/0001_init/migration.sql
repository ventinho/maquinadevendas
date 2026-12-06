-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "Niche" AS ENUM ('B2B_SAAS', 'WOMENS_WELLNESS');

-- CreateEnum
CREATE TYPE "ProductStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'PAUSED');

-- CreateEnum
CREATE TYPE "RunStatus" AS ENUM ('SUCCESS', 'FAILED');

-- CreateEnum
CREATE TYPE "PayoutMethod" AS ENUM ('PAYPAL', 'BANK_TRANSFER', 'OTHER');

-- CreateTable
CREATE TABLE "CategoryTab" (
    "id" TEXT NOT NULL,
    "niche" "Niche" NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "CategoryTab_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Product" (
    "id" TEXT NOT NULL,
    "niche" "Niche" NOT NULL,
    "tabId" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "bestFor" TEXT NOT NULL,
    "specsJson" JSONB NOT NULL,
    "prosJson" JSONB NOT NULL,
    "consJson" JSONB NOT NULL,
    "affiliateUrl" TEXT NOT NULL,
    "network" TEXT NOT NULL,
    "payoutMethod" "PayoutMethod" NOT NULL DEFAULT 'PAYPAL',
    "utmSource" TEXT NOT NULL,
    "utmMedium" TEXT NOT NULL DEFAULT 'tab_comparison',
    "utmCampaign" TEXT NOT NULL,
    "commissionRate" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "status" "ProductStatus" NOT NULL DEFAULT 'DRAFT',
    "clicksCount" INTEGER NOT NULL DEFAULT 0,
    "conversionsCount" INTEGER NOT NULL DEFAULT 0,
    "revenueUsd" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Product_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ClickEvent" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "niche" "Niche" NOT NULL,
    "tabSlug" TEXT NOT NULL,
    "referrer" TEXT,
    "userAgent" TEXT,
    "ipHash" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ClickEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ConversionWebhook" (
    "id" TEXT NOT NULL,
    "productId" TEXT,
    "network" TEXT NOT NULL,
    "payoutMethod" "PayoutMethod" NOT NULL DEFAULT 'PAYPAL',
    "externalOrderId" TEXT NOT NULL,
    "rawPayload" JSONB NOT NULL,
    "commissionUsd" DOUBLE PRECISION NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'confirmed',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ConversionWebhook_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AgentRun" (
    "id" TEXT NOT NULL,
    "agentName" TEXT NOT NULL,
    "niche" "Niche",
    "actionType" TEXT NOT NULL,
    "productId" TEXT,
    "modelUsed" TEXT NOT NULL,
    "inputTokens" INTEGER NOT NULL DEFAULT 0,
    "outputTokens" INTEGER NOT NULL DEFAULT 0,
    "estimatedCostUsd" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "durationMs" INTEGER NOT NULL DEFAULT 0,
    "status" "RunStatus" NOT NULL DEFAULT 'SUCCESS',
    "logSummary" TEXT NOT NULL,
    "errorMessage" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AgentRun_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "CategoryTab_niche_sortOrder_idx" ON "CategoryTab"("niche", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "CategoryTab_niche_slug_key" ON "CategoryTab"("niche", "slug");

-- CreateIndex
CREATE INDEX "Product_niche_status_idx" ON "Product"("niche", "status");

-- CreateIndex
CREATE UNIQUE INDEX "Product_niche_slug_key" ON "Product"("niche", "slug");

-- CreateIndex
CREATE INDEX "ClickEvent_productId_createdAt_idx" ON "ClickEvent"("productId", "createdAt");

-- CreateIndex
CREATE INDEX "ClickEvent_niche_createdAt_idx" ON "ClickEvent"("niche", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "ConversionWebhook_externalOrderId_key" ON "ConversionWebhook"("externalOrderId");

-- CreateIndex
CREATE INDEX "ConversionWebhook_createdAt_idx" ON "ConversionWebhook"("createdAt");

-- CreateIndex
CREATE INDEX "AgentRun_createdAt_idx" ON "AgentRun"("createdAt");

-- CreateIndex
CREATE INDEX "AgentRun_agentName_status_idx" ON "AgentRun"("agentName", "status");

-- AddForeignKey
ALTER TABLE "Product" ADD CONSTRAINT "Product_tabId_fkey" FOREIGN KEY ("tabId") REFERENCES "CategoryTab"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClickEvent" ADD CONSTRAINT "ClickEvent_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ConversionWebhook" ADD CONSTRAINT "ConversionWebhook_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AgentRun" ADD CONSTRAINT "AgentRun_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE SET NULL ON UPDATE CASCADE;

