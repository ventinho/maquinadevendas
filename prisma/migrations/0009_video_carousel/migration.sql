-- Instagram carousel made from the video frames
ALTER TABLE "ProductVideo" ADD COLUMN "carouselSlides" INTEGER;
ALTER TABLE "ProductVideo" ADD COLUMN "instagramCarouselId" TEXT;
ALTER TABLE "ProductVideo" ADD COLUMN "instagramCarouselAt" TIMESTAMP(3);
