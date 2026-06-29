-- AlterTable
ALTER TABLE "Article" ADD COLUMN     "source" TEXT,
ADD COLUMN     "sourceId" TEXT,
ADD COLUMN     "sourceUrl" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Article_source_sourceId_key" ON "Article"("source", "sourceId");
