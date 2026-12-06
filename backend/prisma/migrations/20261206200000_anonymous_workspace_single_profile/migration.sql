-- Anonymous workspace single-profile migration.
-- Generated with `prisma migrate diff` between the previous schema and the
-- new schema, reordered so existing rows are backfilled and merged before
-- the new NOT NULL / unique constraints are applied. The DO block performs
-- the only data migration: workspaces that accumulated more than one
-- profile under the old latest-profile-wins behaviour are merged into their
-- earliest profile (same workspace only; nothing crosses workspaces).

-- CreateTable
CREATE TABLE "CvExtractionBatch" (
    "id" TEXT NOT NULL,
    "profileId" TEXT NOT NULL,
    "totalExtracted" INTEGER NOT NULL,
    "addedCount" INTEGER NOT NULL DEFAULT 0,
    "duplicatesSkipped" INTEGER NOT NULL DEFAULT 0,
    "conflicts" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CvExtractionBatch_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "CvExtractionBatch_profileId_createdAt_idx" ON "CvExtractionBatch"("profileId", "createdAt");

ALTER TABLE "CvExtractionBatch" ADD CONSTRAINT "CvExtractionBatch_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "UserProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AlterTable (nullable first so existing rows can be backfilled)
ALTER TABLE "ProfileFact" ADD COLUMN "conflictsWithFactId" TEXT,
ADD COLUMN "extractionBatchId" TEXT,
ADD COLUMN "normalizedLabel" VARCHAR(200);

-- Backfill the canonical dedupe key for historical facts: trimmed,
-- whitespace-collapsed, lowercased, trailing punctuation removed.
UPDATE "ProfileFact"
SET "normalizedLabel" = rtrim(regexp_replace(lower(btrim("label")), '\s+', ' ', 'g'), ' .,;:');

-- DropIndex early: the old case-sensitive label uniqueness would block
-- moving facts between profiles of the same workspace during the merge.
DROP INDEX "ProfileFact_profileId_kind_label_key";

-- Merge duplicate profiles within each workspace into the earliest profile.
-- Facts are moved and de-duplicated by (kind, normalizedLabel), keeping a
-- confirmed fact over a proposed one, then the earliest. Drafts are moved;
-- when both profiles drafted the same founder, the most recently updated
-- draft survives and the other's outreach events are repointed to it.
-- Recomputable legacy match rankings of merged-away profiles are dropped.
DO $$
DECLARE
  survivor RECORD;
  dup RECORD;
  d RECORD;
  keep RECORD;
BEGIN
  FOR survivor IN
    SELECT DISTINCT ON ("sessionId") * FROM "UserProfile"
    ORDER BY "sessionId", "createdAt" ASC, id ASC
  LOOP
    FOR dup IN
      SELECT * FROM "UserProfile"
      WHERE "sessionId" = survivor."sessionId" AND id <> survivor.id
    LOOP
      FOR d IN SELECT * FROM "OutreachDraft" WHERE "profileId" = dup.id LOOP
        SELECT * INTO keep FROM "OutreachDraft"
        WHERE "profileId" = survivor.id AND "founderId" = d."founderId";
        IF keep.id IS NULL THEN
          UPDATE "OutreachDraft" SET "profileId" = survivor.id WHERE id = d.id;
        ELSIF d."updatedAt" > keep."updatedAt" THEN
          UPDATE "OutreachEvent" SET "draftId" = d.id WHERE "draftId" = keep.id;
          DELETE FROM "OutreachDraft" WHERE id = keep.id;
          UPDATE "OutreachDraft" SET "profileId" = survivor.id WHERE id = d.id;
        ELSE
          UPDATE "OutreachEvent" SET "draftId" = keep.id WHERE "draftId" = d.id;
          DELETE FROM "OutreachDraft" WHERE id = d.id;
        END IF;
      END LOOP;
      DELETE FROM "MatchRanking" WHERE "profileId" = dup.id;
      UPDATE "ProfileFact" SET "profileId" = survivor.id WHERE "profileId" = dup.id;
      UPDATE "CvExtractionBatch" SET "profileId" = survivor.id WHERE "profileId" = dup.id;
      DELETE FROM "UserProfile" WHERE id = dup.id;
    END LOOP;
    DELETE FROM "ProfileFact" f
    USING (
      SELECT id, ROW_NUMBER() OVER (
        PARTITION BY "profileId", "kind", "normalizedLabel"
        ORDER BY CASE WHEN "confirmed" THEN 0 ELSE 1 END, "createdAt" ASC, id ASC
      ) AS rn
      FROM "ProfileFact" WHERE "profileId" = survivor.id
    ) ranked
    WHERE f.id = ranked.id AND ranked.rn > 1;
  END LOOP;
END $$;

-- AlterTable
ALTER TABLE "ProfileFact" ALTER COLUMN "normalizedLabel" SET NOT NULL;

-- CreateIndex
CREATE INDEX "ProfileFact_extractionBatchId_idx" ON "ProfileFact"("extractionBatchId");

CREATE UNIQUE INDEX "UserProfile_sessionId_key" ON "UserProfile"("sessionId");

CREATE UNIQUE INDEX "ProfileFact_profileId_kind_normalizedLabel_key" ON "ProfileFact"("profileId", "kind", "normalizedLabel");

-- AddForeignKey
ALTER TABLE "ProfileFact" ADD CONSTRAINT "ProfileFact_extractionBatchId_fkey" FOREIGN KEY ("extractionBatchId") REFERENCES "CvExtractionBatch"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "ProfileFact" ADD CONSTRAINT "ProfileFact_conflictsWithFactId_fkey" FOREIGN KEY ("conflictsWithFactId") REFERENCES "ProfileFact"("id") ON DELETE SET NULL ON UPDATE CASCADE;
