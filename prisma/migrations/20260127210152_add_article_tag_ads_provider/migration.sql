-- CreateEnum
CREATE TYPE "AdProvider" AS ENUM ('custom', 'google');

-- AlterTable
ALTER TABLE "AdSlot" ADD COLUMN     "googleFormat" TEXT,
ADD COLUMN     "googleResponsive" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "googleSlot" TEXT,
ADD COLUMN     "provider" "AdProvider" NOT NULL DEFAULT 'custom';

-- AlterTable
ALTER TABLE "Article" ADD COLUMN     "tag" TEXT;

-- CreateIndex
CREATE INDEX "AdSlot_provider_idx" ON "AdSlot"("provider");
