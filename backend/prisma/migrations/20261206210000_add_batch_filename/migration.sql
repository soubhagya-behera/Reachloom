-- Add the sanitized original filename (basename only) to CV extraction
-- batches for upload-history display. Nullable: batches created before
-- filename capture existed keep NULL. The original PDF is never retained.
-- Generated with `prisma migrate diff` (from-migrations -> schema).

-- AlterTable
ALTER TABLE "CvExtractionBatch" ADD COLUMN "fileName" VARCHAR(120);
