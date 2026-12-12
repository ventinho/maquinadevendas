-- CreateEnum
CREATE TYPE "OrderStatus" AS ENUM ('PAID', 'REFUNDED');

-- DropForeignKey
ALTER TABLE "Product" DROP CONSTRAINT "Product_tabId_fkey";

-- DropForeignKey
ALTER TABLE "ClickEvent" DROP CONSTRAINT "ClickEvent_productId_fkey";

-- DropForeignKey
ALTER TABLE "PageView" DROP CONSTRAINT "PageView_productId_fkey";

-- DropForeignKey
ALTER TABLE "ConversionWebhook" DROP CONSTRAINT "ConversionWebhook_productId_fkey";

-- DropForeignKey
ALTER TABLE "AgentRun" DROP CONSTRAINT "AgentRun_productId_fkey";

-- DropForeignKey
ALTER TABLE "ProductVideo" DROP CONSTRAINT "ProductVideo_productId_fkey";

-- DropForeignKey
ALTER TABLE "OutreachEmail" DROP CONSTRAINT "OutreachEmail_productId_fkey";

-- DropForeignKey
ALTER TABLE "ComparisonProposal" DROP CONSTRAINT "ComparisonProposal_productId_fkey";

-- DropForeignKey
ALTER TABLE "ProductTranslation" DROP CONSTRAINT "ProductTranslation_productId_fkey";

-- DropForeignKey
ALTER TABLE "TabTranslation" DROP CONSTRAINT "TabTranslation_tabId_fkey";

-- DropIndex
DROP INDEX "PageView_productId_createdAt_idx";

-- AlterTable
ALTER TABLE "PageView" DROP COLUMN "productId";

-- AlterTable
ALTER TABLE "AgentRun" DROP COLUMN "productId";

-- AlterTable
ALTER TABLE "OutreachEmail" DROP COLUMN "productId",
ADD COLUMN     "tool" TEXT;

-- DropTable
DROP TABLE "CategoryTab";

-- DropTable
DROP TABLE "Product";

-- DropTable
DROP TABLE "ClickEvent";

-- DropTable
DROP TABLE "ConversionWebhook";

-- DropTable
DROP TABLE "ProductVideo";

-- DropTable
DROP TABLE "ComparisonProposal";

-- DropTable
DROP TABLE "ProductTranslation";

-- DropTable
DROP TABLE "TabTranslation";

-- DropTable
DROP TABLE "BrainNote";

-- DropEnum
DROP TYPE "ProductStatus";

-- DropEnum
DROP TYPE "PayoutMethod";

-- DropEnum
DROP TYPE "VideoStatus";

-- DropEnum
DROP TYPE "ProposalStatus";

-- CreateTable
CREATE TABLE "Order" (
    "id" TEXT NOT NULL,
    "tool" TEXT NOT NULL,
    "stripeSessionId" TEXT NOT NULL,
    "paymentIntent" TEXT,
    "email" TEXT NOT NULL,
    "amountCents" INTEGER NOT NULL,
    "currency" TEXT NOT NULL,
    "locale" TEXT NOT NULL DEFAULT 'en',
    "status" "OrderStatus" NOT NULL DEFAULT 'PAID',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Order_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Order_stripeSessionId_key" ON "Order"("stripeSessionId");

-- CreateIndex
CREATE UNIQUE INDEX "Order_paymentIntent_key" ON "Order"("paymentIntent");

-- CreateIndex
CREATE INDEX "Order_createdAt_idx" ON "Order"("createdAt");

-- CreateIndex
CREATE INDEX "Order_email_tool_idx" ON "Order"("email", "tool");


-- Supabase: the public REST API stays closed; the app connects as the table owner.
ALTER TABLE "Order" ENABLE ROW LEVEL SECURITY;
