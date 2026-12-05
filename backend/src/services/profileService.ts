import { Prisma, type FactKind, type ProfileSource } from '@prisma/client';
import { prisma } from '../db/client.js';
import { HttpError } from '../errors.js';
import { extractFactsFromText, type ExtractedFact } from './extractionService.js';
import type { CreateProfileInput, FactInput } from '../contracts.js';

function normalize(label: string): string {
  return label.trim().toLowerCase();
}

export async function getProfile(sessionId: string) {
  const profile = await prisma.userProfile.findFirst({
    where: { sessionId },
    orderBy: { createdAt: 'desc' },
    include: { facts: { orderBy: { createdAt: 'asc' } } },
  });
  if (!profile) throw new HttpError(404, 'NOT_FOUND', 'No profile for this session');
  return profile;
}

export async function createProfile(
  sessionId: string,
  input: CreateProfileInput,
  source: ProfileSource = 'manual',
  extracted = false,
) {
  const seen = new Set<string>();
  const facts = input.facts.filter((fact) => {
    const key = `${fact.kind}:${normalize(fact.label)}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  return prisma.userProfile.create({
    data: {
      sessionId,
      headline: input.headline,
      location: input.location,
      summary: input.summary,
      source,
      facts: {
        create: facts.map((fact: FactInput) => ({
          kind: fact.kind as FactKind,
          label: normalize(fact.label),
          detail: fact.detail,
          confidence: extracted ? 0.6 : 1,
          confirmed: !extracted,
        })),
      },
    },
    include: { facts: { orderBy: { createdAt: 'asc' } } },
  });
}

export async function createProfileFromText(sessionId: string, text: string, headline: string) {
  const extracted: ExtractedFact[] = extractFactsFromText(text);
  return createProfile(
    sessionId,
    {
      headline,
      summary: 'Extracted from the uploaded CV. Only normalized facts are retained.',
      facts: extracted.map((fact) => ({ kind: fact.kind, label: fact.label })),
    },
    'resume',
    true,
  );
}

export async function addFact(sessionId: string, fact: FactInput) {
  const profile = await getProfile(sessionId);
  try {
    return await prisma.profileFact.create({
      data: {
        profileId: profile.id,
        kind: fact.kind as FactKind,
        label: normalize(fact.label),
        detail: fact.detail,
        confidence: 1,
        confirmed: true,
      },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      throw new HttpError(409, 'CONFLICT', 'That fact already exists on this profile');
    }
    throw error;
  }
}

async function ownedFact(sessionId: string, factId: string) {
  const profile = await getProfile(sessionId);
  const fact = await prisma.profileFact.findFirst({ where: { id: factId, profileId: profile.id } });
  if (!fact) throw new HttpError(404, 'NOT_FOUND', 'Fact not found');
  return fact;
}

export async function updateFact(
  sessionId: string,
  factId: string,
  patch: { label?: string; detail?: string; confirmed?: boolean },
) {
  await ownedFact(sessionId, factId);
  return prisma.profileFact.update({
    where: { id: factId },
    data: {
      label: patch.label ? normalize(patch.label) : undefined,
      detail: patch.detail,
      confirmed: patch.confirmed,
      confidence: patch.confirmed ? 1 : undefined,
    },
  });
}

export async function deleteFact(sessionId: string, factId: string): Promise<void> {
  await ownedFact(sessionId, factId);
  await prisma.profileFact.delete({ where: { id: factId } });
}
