-- Remembered admin devices (skip the second factor only)
CREATE TABLE "AdminDevice" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastUsedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "userAgent" TEXT,
    CONSTRAINT "AdminDevice_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "AdminDevice_userId_idx" ON "AdminDevice"("userId");
ALTER TABLE "AdminDevice" ADD CONSTRAINT "AdminDevice_userId_fkey" FOREIGN KEY ("userId") REFERENCES "AdminUser"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "AdminDevice" ENABLE ROW LEVEL SECURITY;
