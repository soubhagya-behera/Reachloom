import { createRequire } from 'node:module';
import { PrismaClient, Prisma, type SourceType } from '@prisma/client';

const require = createRequire(import.meta.url);
const data = require('./seed-data.json') as SeedData;
const prisma = new PrismaClient();

interface SeedSource {
  type: string;
  title: string;
  url: string;
  capturedAt: string;
  snippet?: string;
}

interface SeedFounder {
  name: string;
  role: string;
  bio?: string;
  experience?: string;
  source: SeedSource;
}

interface SeedStartup {
  name: string;
  websiteUrl?: string;
  sector: string;
  stage?: string;
  location?: string;
  description: string;
  source: SeedSource;
  founders: SeedFounder[];
}

interface SeedData {
  capturedAt: string;
  note: string;
  startups: SeedStartup[];
}

async function upsertSource(source: SeedSource) {
  return prisma.evidenceSource.upsert({
    where: { url: source.url },
    create: {
      type: source.type as SourceType,
      title: source.title,
      url: source.url,
      capturedAt: new Date(source.capturedAt),
      snippet: source.snippet,
    },
    update: {
      type: source.type as SourceType,
      title: source.title,
      capturedAt: new Date(source.capturedAt),
      snippet: source.snippet,
    },
  });
}

async function main() {
  if (data.startups.length < 12 || data.startups.length > 15) {
    throw new Error(`Expected 12–15 startups, found ${data.startups.length}`);
  }

  for (const item of data.startups) {
    const source = await upsertSource(item.source);
    const startup = await prisma.startup.upsert({
      where: { name: item.name },
      create: {
        name: item.name,
        websiteUrl: item.websiteUrl,
        sector: item.sector,
        stage: item.stage,
        location: item.location,
        description: item.description,
        sourceId: source.id,
      },
      update: {
        websiteUrl: item.websiteUrl,
        sector: item.sector,
        stage: item.stage,
        location: item.location,
        description: item.description,
        sourceId: source.id,
      },
    });

    for (const founder of item.founders) {
      const founderSource = await upsertSource(founder.source);
      const founderCreate: Prisma.FounderCreateInput = {
        name: founder.name,
        role: founder.role,
        bio: founder.bio,
        experience: founder.experience,
        source: { connect: { id: founderSource.id } },
        startup: { connect: { id: startup.id } },
      };
      const founderUpdate: Prisma.FounderUpdateInput = {
        role: founder.role,
        bio: founder.bio,
        experience: founder.experience,
        source: { connect: { id: founderSource.id } },
      };
      await prisma.founder.upsert({
        where: { startupId_name: { startupId: startup.id, name: founder.name } },
        create: founderCreate,
        update: founderUpdate,
      });
    }
  }

  const counts = {
    startups: await prisma.startup.count(),
    founders: await prisma.founder.count(),
    sources: await prisma.evidenceSource.count(),
    emailCandidates: await prisma.founderEmailCandidate.count(),
  };
  console.log('[seed]', JSON.stringify(counts));
}

main()
  .catch((error: unknown) => {
    console.error('[seed] failed', error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
