-- Needs found on the web that a small browser-only tool could solve (step 1 of own micro tools)
CREATE TABLE "Need" (
    "id" TEXT NOT NULL,
    "niche" "Niche",
    "focus" TEXT NOT NULL,
    "problem" TEXT NOT NULL,
    "audience" TEXT NOT NULL,
    "idea" TEXT NOT NULL,
    "evidence" JSONB NOT NULL,
    "paySignals" TEXT,
    "pain" INTEGER NOT NULL DEFAULT 0,
    "pay" INTEGER NOT NULL DEFAULT 0,
    "feasibility" INTEGER NOT NULL DEFAULT 0,
    "score" INTEGER NOT NULL DEFAULT 0,
    "browserOnly" BOOLEAN NOT NULL DEFAULT false,
    "verdict" TEXT,
    "status" TEXT NOT NULL DEFAULT 'NEW',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Need_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "Need_status_score_idx" ON "Need"("status", "score");
CREATE INDEX "Need_createdAt_idx" ON "Need"("createdAt");

ALTER TABLE "Need" ENABLE ROW LEVEL SECURITY;
