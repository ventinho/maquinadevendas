-- Newsletter list (double opt-in)
CREATE TYPE "SubscriberStatus" AS ENUM ('PENDING', 'CONFIRMED', 'UNSUBSCRIBED');

CREATE TABLE "Subscriber" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "locale" TEXT NOT NULL DEFAULT 'en',
    "source" TEXT,
    "status" "SubscriberStatus" NOT NULL DEFAULT 'PENDING',
    "ipHash" TEXT,
    "confirmSentAt" TIMESTAMP(3),
    "confirmedAt" TIMESTAMP(3),
    "lastDigestAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Subscriber_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Subscriber_email_key" ON "Subscriber"("email");
CREATE INDEX "Subscriber_status_idx" ON "Subscriber"("status");
CREATE INDEX "Subscriber_ipHash_createdAt_idx" ON "Subscriber"("ipHash", "createdAt");

ALTER TABLE "Subscriber" ENABLE ROW LEVEL SECURITY;
