-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "FactKind" AS ENUM ('education', 'experience', 'skill', 'interest');

-- CreateEnum
CREATE TYPE "ProfileSource" AS ENUM ('manual', 'resume', 'mixed');

-- CreateEnum
CREATE TYPE "SourceType" AS ENUM ('official_website', 'press', 'public_profile', 'funding_listing', 'other');

-- CreateEnum
CREATE TYPE "EmailStatus" AS ENUM ('source_confirmed', 'syntax_checked');

-- CreateEnum
CREATE TYPE "MatchFactor" AS ENUM ('shared_skill', 'sector_interest', 'shared_experience', 'education_overlap', 'location', 'stage_fit');

-- CreateEnum
CREATE TYPE "DraftMode" AS ENUM ('template', 'ollama_polished');

-- CreateEnum
CREATE TYPE "OutreachState" AS ENUM ('drafted', 'test_sent', 'contacted', 'replied', 'follow_up');

-- CreateTable
CREATE TABLE "DemoSession" (
    "id" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DemoSession_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserProfile" (
    "id" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "headline" VARCHAR(160) NOT NULL,
    "location" VARCHAR(120),
    "summary" VARCHAR(2000),
    "source" "ProfileSource" NOT NULL DEFAULT 'manual',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "UserProfile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProfileFact" (
    "id" TEXT NOT NULL,
    "profileId" TEXT NOT NULL,
    "kind" "FactKind" NOT NULL,
    "label" VARCHAR(200) NOT NULL,
    "detail" VARCHAR(500),
    "confidence" DOUBLE PRECISION NOT NULL,
    "confirmed" BOOLEAN NOT NULL DEFAULT false,
    "sourceId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ProfileFact_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Startup" (
    "id" TEXT NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "websiteUrl" VARCHAR(500),
    "sector" VARCHAR(80) NOT NULL,
    "stage" VARCHAR(40),
    "location" VARCHAR(120),
    "description" VARCHAR(2000) NOT NULL,
    "sourceId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Startup_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Founder" (
    "id" TEXT NOT NULL,
    "startupId" TEXT NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "role" VARCHAR(120) NOT NULL,
    "bio" VARCHAR(2000),
    "experience" VARCHAR(2000),
    "background" VARCHAR(2000),
    "sourceId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Founder_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EvidenceSource" (
    "id" TEXT NOT NULL,
    "type" "SourceType" NOT NULL,
    "title" VARCHAR(200) NOT NULL,
    "url" VARCHAR(1000) NOT NULL,
    "capturedAt" TIMESTAMP(3) NOT NULL,
    "snippet" VARCHAR(1000),
    "notes" VARCHAR(500),

    CONSTRAINT "EvidenceSource_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FounderEmailCandidate" (
    "id" TEXT NOT NULL,
    "founderId" TEXT NOT NULL,
    "sourceId" TEXT NOT NULL,
    "email" VARCHAR(320) NOT NULL,
    "status" "EmailStatus" NOT NULL DEFAULT 'source_confirmed',
    "confidence" DOUBLE PRECISION NOT NULL,
    "note" VARCHAR(500),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FounderEmailCandidate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MatchRanking" (
    "id" TEXT NOT NULL,
    "profileId" TEXT NOT NULL,
    "founderId" TEXT NOT NULL,
    "score" DOUBLE PRECISION NOT NULL,
    "algorithmVersion" VARCHAR(40) NOT NULL,
    "computedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MatchRanking_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MatchReason" (
    "id" TEXT NOT NULL,
    "rankingId" TEXT NOT NULL,
    "factor" "MatchFactor" NOT NULL,
    "label" VARCHAR(200) NOT NULL,
    "weight" DOUBLE PRECISION NOT NULL,
    "evidenceId" TEXT,

    CONSTRAINT "MatchReason_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OutreachDraft" (
    "id" TEXT NOT NULL,
    "profileId" TEXT NOT NULL,
    "founderId" TEXT NOT NULL,
    "subject" VARCHAR(200) NOT NULL,
    "body" VARCHAR(5000) NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,
    "mode" "DraftMode" NOT NULL DEFAULT 'template',
    "status" "OutreachState" NOT NULL DEFAULT 'drafted',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "OutreachDraft_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OutreachEvent" (
    "id" TEXT NOT NULL,
    "founderId" TEXT NOT NULL,
    "draftId" TEXT,
    "type" "OutreachState" NOT NULL,
    "occurredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "note" VARCHAR(500),

    CONSTRAINT "OutreachEvent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "DemoSession_tokenHash_key" ON "DemoSession"("tokenHash");

-- CreateIndex
CREATE INDEX "ProfileFact_profileId_kind_idx" ON "ProfileFact"("profileId", "kind");

-- CreateIndex
CREATE UNIQUE INDEX "ProfileFact_profileId_kind_label_key" ON "ProfileFact"("profileId", "kind", "label");

-- CreateIndex
CREATE UNIQUE INDEX "Startup_name_key" ON "Startup"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Startup_websiteUrl_key" ON "Startup"("websiteUrl");

-- CreateIndex
CREATE INDEX "Startup_sector_idx" ON "Startup"("sector");

-- CreateIndex
CREATE INDEX "Startup_location_idx" ON "Startup"("location");

-- CreateIndex
CREATE INDEX "Founder_startupId_idx" ON "Founder"("startupId");

-- CreateIndex
CREATE UNIQUE INDEX "Founder_startupId_name_key" ON "Founder"("startupId", "name");

-- CreateIndex
CREATE UNIQUE INDEX "EvidenceSource_url_key" ON "EvidenceSource"("url");

-- CreateIndex
CREATE INDEX "EvidenceSource_type_idx" ON "EvidenceSource"("type");

-- CreateIndex
CREATE INDEX "FounderEmailCandidate_status_idx" ON "FounderEmailCandidate"("status");

-- CreateIndex
CREATE UNIQUE INDEX "FounderEmailCandidate_founderId_email_key" ON "FounderEmailCandidate"("founderId", "email");

-- CreateIndex
CREATE INDEX "MatchRanking_profileId_score_idx" ON "MatchRanking"("profileId", "score");

-- CreateIndex
CREATE UNIQUE INDEX "MatchRanking_profileId_founderId_algorithmVersion_key" ON "MatchRanking"("profileId", "founderId", "algorithmVersion");

-- CreateIndex
CREATE UNIQUE INDEX "MatchReason_rankingId_factor_key" ON "MatchReason"("rankingId", "factor");

-- CreateIndex
CREATE INDEX "OutreachDraft_founderId_idx" ON "OutreachDraft"("founderId");

-- CreateIndex
CREATE INDEX "OutreachDraft_status_idx" ON "OutreachDraft"("status");

-- CreateIndex
CREATE UNIQUE INDEX "OutreachDraft_profileId_founderId_key" ON "OutreachDraft"("profileId", "founderId");

-- CreateIndex
CREATE INDEX "OutreachEvent_founderId_occurredAt_idx" ON "OutreachEvent"("founderId", "occurredAt");

-- CreateIndex
CREATE INDEX "OutreachEvent_type_idx" ON "OutreachEvent"("type");

-- AddForeignKey
ALTER TABLE "UserProfile" ADD CONSTRAINT "UserProfile_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "DemoSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProfileFact" ADD CONSTRAINT "ProfileFact_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "UserProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProfileFact" ADD CONSTRAINT "ProfileFact_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "EvidenceSource"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Startup" ADD CONSTRAINT "Startup_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "EvidenceSource"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Founder" ADD CONSTRAINT "Founder_startupId_fkey" FOREIGN KEY ("startupId") REFERENCES "Startup"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Founder" ADD CONSTRAINT "Founder_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "EvidenceSource"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FounderEmailCandidate" ADD CONSTRAINT "FounderEmailCandidate_founderId_fkey" FOREIGN KEY ("founderId") REFERENCES "Founder"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FounderEmailCandidate" ADD CONSTRAINT "FounderEmailCandidate_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "EvidenceSource"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MatchRanking" ADD CONSTRAINT "MatchRanking_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "UserProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MatchRanking" ADD CONSTRAINT "MatchRanking_founderId_fkey" FOREIGN KEY ("founderId") REFERENCES "Founder"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MatchReason" ADD CONSTRAINT "MatchReason_rankingId_fkey" FOREIGN KEY ("rankingId") REFERENCES "MatchRanking"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MatchReason" ADD CONSTRAINT "MatchReason_evidenceId_fkey" FOREIGN KEY ("evidenceId") REFERENCES "EvidenceSource"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OutreachDraft" ADD CONSTRAINT "OutreachDraft_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "UserProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OutreachDraft" ADD CONSTRAINT "OutreachDraft_founderId_fkey" FOREIGN KEY ("founderId") REFERENCES "Founder"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OutreachEvent" ADD CONSTRAINT "OutreachEvent_founderId_fkey" FOREIGN KEY ("founderId") REFERENCES "Founder"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OutreachEvent" ADD CONSTRAINT "OutreachEvent_draftId_fkey" FOREIGN KEY ("draftId") REFERENCES "OutreachDraft"("id") ON DELETE SET NULL ON UPDATE CASCADE;
