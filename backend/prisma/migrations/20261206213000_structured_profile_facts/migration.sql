-- Intelligent Resume-to-Profile v1: structured profile sections.
-- Additive only: three new FactKind values and nullable structured fields
-- on ProfileFact. Historical facts keep NULL structured fields and display
-- via label/detail; no existing rows are changed or discarded.
-- Generated with `prisma migrate diff` (from-migrations -> schema).

-- AlterEnum
ALTER TYPE "FactKind" ADD VALUE 'project';
ALTER TYPE "FactKind" ADD VALUE 'certification';
ALTER TYPE "FactKind" ADD VALUE 'opensource';

-- AlterTable
ALTER TABLE "ProfileFact" ADD COLUMN "category" VARCHAR(80),
ADD COLUMN "description" VARCHAR(2000),
ADD COLUMN "employmentType" VARCHAR(40),
ADD COLUMN "endLabel" VARCHAR(60),
ADD COLUMN "grade" VARCHAR(40),
ADD COLUMN "location" VARCHAR(120),
ADD COLUMN "organization" VARCHAR(160),
ADD COLUMN "startLabel" VARCHAR(60),
ADD COLUMN "technologies" TEXT[],
ADD COLUMN "url" VARCHAR(500);
