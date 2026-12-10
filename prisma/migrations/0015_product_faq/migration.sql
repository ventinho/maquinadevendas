-- Questions and answers per product, written by the faq-writer agent and translated with the product
ALTER TABLE "Product" ADD COLUMN "faqJson" JSONB, ADD COLUMN "faqHash" TEXT;
ALTER TABLE "ProductTranslation" ADD COLUMN "faqJson" JSONB;
