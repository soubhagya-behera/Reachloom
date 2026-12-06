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

interface SeedEmailCandidate {
  founderName: string;
  startupName: string;
  email: string;
  status: string;
  confidence: number;
  note?: string;
  source: SeedSource;
}

interface SeedData {
  capturedAt: string;
  note: string;
  startups: SeedStartup[];
  emailCandidates?: SeedEmailCandidate[];
}

const snippetsByUrlThisRun = new Map<string, string>();

async function upsertSource(source: SeedSource) {
  // Sources are keyed by URL, so one URL must carry one snippet within a run.
  // Conflicting excerpts for the same URL would silently overwrite each other
  // (last write wins) and misattribute evidence to the wrong founder.
  const incoming = source.snippet ?? '';
  const seen = snippetsByUrlThisRun.get(source.url);
  if (seen !== undefined && seen !== incoming) {
    throw new Error(
      `Conflicting snippets for source URL ${source.url} in one seed run; refusing to overwrite evidence.`,
    );
  }
  snippetsByUrlThisRun.set(source.url, incoming);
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

  for (const candidate of data.emailCandidates ?? []) {
    const candidateSource = await upsertSource(candidate.source);
    const startup = await prisma.startup.findUnique({ where: { name: candidate.startupName } });
    if (!startup) throw new Error(`Email candidate references unknown startup: ${candidate.startupName}`);
    const founder = await prisma.founder.findUnique({
      where: { startupId_name: { startupId: startup.id, name: candidate.founderName } },
    });
    if (!founder) throw new Error(`Email candidate references unknown founder: ${candidate.founderName}`);
    if (candidate.status !== 'source_confirmed') {
      throw new Error(`Only source_confirmed email candidates may be seeded, found: ${candidate.status}`);
    }
    await prisma.founderEmailCandidate.upsert({
      where: { founderId_email: { founderId: founder.id, email: candidate.email } },
      create: {
        founderId: founder.id,
        sourceId: candidateSource.id,
        email: candidate.email,
        status: 'source_confirmed',
        confidence: candidate.confidence,
        note: candidate.note,
      },
      update: {
        sourceId: candidateSource.id,
        status: 'source_confirmed',
        confidence: candidate.confidence,
        note: candidate.note,
      },
    });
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
