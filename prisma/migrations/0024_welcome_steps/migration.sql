-- Welcome sequence: 0 = welcome only, 1 = "most compared" sent, 2 = "who each option suits" sent (sequence done).
ALTER TABLE "Subscriber" ADD COLUMN "welcomeStep" INTEGER NOT NULL DEFAULT 0;
-- People who subscribed before the sequence existed skip it.
UPDATE "Subscriber" SET "welcomeStep" = 2;
