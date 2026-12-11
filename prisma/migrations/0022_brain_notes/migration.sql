-- "Super brain": niche briefs and lessons learned from results, read by the writing agents
CREATE TABLE "BrainNote" (
    "id" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "niche" "Niche",
    "scope" TEXT NOT NULL DEFAULT 'all',
    "en" JSONB NOT NULL,
    "pt" JSONB NOT NULL,
    "evidence" TEXT,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "BrainNote_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "BrainNote_kind_active_idx" ON "BrainNote"("kind", "active");
CREATE INDEX "BrainNote_createdAt_idx" ON "BrainNote"("createdAt");

ALTER TABLE "BrainNote" ENABLE ROW LEVEL SECURITY;
