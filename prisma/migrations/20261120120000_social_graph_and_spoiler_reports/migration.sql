-- Social graph (follow edges + library visibility) and spoiler reports.
--
-- Additive: one enum, one enum value, one column with a default, one table.
-- Nothing existing changes shape, so this is safe to deploy before the code.

-- CreateEnum
CREATE TYPE "LibraryVisibility" AS ENUM ('public', 'followers', 'private');

-- AlterEnum: a spoiler flag is a report reason, not a separate reporting table —
-- the queue, the one-report-per-reader rule and the resolution path already exist.
ALTER TYPE "CommentReportReason" ADD VALUE 'spoiler';

-- AlterTable
ALTER TABLE "User" ADD COLUMN "library_visibility" "LibraryVisibility" NOT NULL DEFAULT 'public';

-- CreateTable
CREATE TABLE "follows" (
    "id" TEXT NOT NULL,
    "follower_id" TEXT NOT NULL,
    "following_id" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "follows_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "follows_follower_id_following_id_key" ON "follows"("follower_id", "following_id");

-- CreateIndex
CREATE INDEX "follows_following_id_created_at_idx" ON "follows"("following_id", "created_at");

-- AddForeignKey
ALTER TABLE "follows" ADD CONSTRAINT "follows_follower_id_fkey" FOREIGN KEY ("follower_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "follows" ADD CONSTRAINT "follows_following_id_fkey" FOREIGN KEY ("following_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- A self-follow would inflate both counters and mean nothing. Prisma cannot
-- express a cross-column constraint, so it lives here with the other CHECKs.
ALTER TABLE "follows" ADD CONSTRAINT "follows_no_self_follow_check" CHECK ("follower_id" <> "following_id");
