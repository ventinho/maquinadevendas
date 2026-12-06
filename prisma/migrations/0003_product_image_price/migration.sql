-- Image and price shown in the home grid and on the product page.
ALTER TABLE "Product" ADD COLUMN "imageUrl" TEXT, ADD COLUMN "priceLabel" TEXT;
