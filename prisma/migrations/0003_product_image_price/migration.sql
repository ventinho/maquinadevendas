-- Imagem e preço mostrados na grelha da página inicial e na página de produto.
ALTER TABLE "Product" ADD COLUMN "imageUrl" TEXT, ADD COLUMN "priceLabel" TEXT;
