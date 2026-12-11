-- Spy agent: market research reports (affiliate sites, Instagram profiles, networks, niches)
CREATE TABLE "SpyReport" (
    "id" TEXT NOT NULL,
    "focus" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "data" JSONB NOT NULL,
    "searches" INTEGER NOT NULL DEFAULT 0,
    "costUsd" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "SpyReport_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "SpyReport_createdAt_idx" ON "SpyReport"("createdAt");

ALTER TABLE "SpyReport" ENABLE ROW LEVEL SECURITY;
