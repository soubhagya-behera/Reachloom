import { MatchFactor, type ProfileFact } from '@prisma/client';
import { prisma } from '../db/client.js';
import { HttpError } from '../errors.js';
import { SKILL_TOKENS } from './extractionService.js';

export const MATCH_VERSION = 'deterministic-v1';

const WEIGHTS = {
  [MatchFactor.shared_skill]: 0.3,
  [MatchFactor.sector_interest]: 0.25,
  [MatchFactor.shared_experience]: 0.15,
  [MatchFactor.education_overlap]: 0.1,
  [MatchFactor.location]: 0.1,
  [MatchFactor.stage_fit]: 0.1,
} as const;

function tokens(value: string | null | undefined): Set<string> {
  return new Set(
    (value ?? '')
      .toLowerCase()
      .split(/[^a-z0-9.+#-]+/)
      .map((token) => token.trim())
      .filter((token) => token.length > 2),
  );
}

interface ReasonInput {
  factor: MatchFactor;
  label: string;
  weight: number;
  evidenceId: string | null;
}

interface Candidate {
  founderId: string;
  score: number;
  reasons: ReasonInput[];
}

export function scoreCandidate(
  facts: ProfileFact[],
  profileLocation: string | null | undefined,
  founder: {
    id: string;
    name: string;
    bio: string | null;
    experience: string | null;
    background: string | null;
    sourceId: string | null;
    startup: {
      id: string;
      name: string;
      sector: string;
      stage: string | null;
      location: string | null;
      description: string;
      sourceId: string | null;
    };
  },
): Candidate {
  const skillFacts = facts.filter((fact) => fact.kind === 'skill').map((fact) => tokens(fact.label));
  const interestFacts = facts.filter((fact) => fact.kind === 'interest').map((fact) => tokens(fact.label));
  const experienceFacts = facts.filter((fact) => fact.kind === 'experience').map((fact) => tokens(fact.label));
  const educationFacts = facts.filter((fact) => fact.kind === 'education').map((fact) => tokens(fact.label));
  const profileLocationFacts = facts.filter((fact) => fact.kind === 'experience' || fact.kind === 'interest');

  const founderText = [founder.bio, founder.experience, founder.background].join(' ');
  const startupText = [founder.startup.sector, founder.startup.description, founder.startup.stage].join(' ');
  const founderTokens = tokens(founderText);
  const startupTokens = tokens(startupText);
  const evidenceId = founder.sourceId ?? founder.startup.sourceId;
  const reasons: ReasonInput[] = [];

  for (const factTokens of skillFacts) {
    const overlap = [...factTokens].find(
      (token) => SKILL_TOKENS.includes(token) && (founderTokens.has(token) || startupTokens.has(token)),
    );
    if (overlap) {
      reasons.push({
        factor: MatchFactor.shared_skill,
        label: `Shared skill: ${overlap}`,
        weight: WEIGHTS[MatchFactor.shared_skill],
        evidenceId,
      });
      break;
    }
  }

  const interestToken = interestFacts
    .flatMap((set) => [...set])
    .find((token) => startupText.toLowerCase().includes(token));
  if (interestToken) {
    reasons.push({
      factor: MatchFactor.sector_interest,
      label: `Your interest in ${interestToken} matches ${founder.startup.name}'s sector`,
      weight: WEIGHTS[MatchFactor.sector_interest],
      evidenceId,
    });
  }

  const experienceToken = experienceFacts
    .flatMap((set) => [...set])
    .find((token) => founderTokens.has(token));
  if (experienceToken) {
    reasons.push({
      factor: MatchFactor.shared_experience,
      label: `Shared experience domain: ${experienceToken}`,
      weight: WEIGHTS[MatchFactor.shared_experience],
      evidenceId,
    });
  }

  const educationToken = educationFacts
    .flatMap((set) => [...set])
    .find((token) => founderTokens.has(token));
  if (educationToken) {
    reasons.push({
      factor: MatchFactor.education_overlap,
      label: `Education overlap: ${educationToken}`,
      weight: WEIGHTS[MatchFactor.education_overlap],
      evidenceId,
    });
  }

  const locationToken =
    tokens(profileLocation).size > 0
      ? [...tokens(profileLocation)][0]
      : profileLocationFacts
          .map((fact) => tokens(fact.detail ?? fact.label))
          .flatMap((set) => [...set])
          .find((token) => founder.startup.location?.toLowerCase().includes(token));
  const profileLocationMatch = locationToken && founder.startup.location?.toLowerCase().includes(locationToken);
  if (profileLocationMatch) {
    reasons.push({
      factor: MatchFactor.location,
      label: `Location overlap: ${locationToken}`,
      weight: WEIGHTS[MatchFactor.location],
      evidenceId,
    });
  }

  const earlyStage = interestFacts
    .flatMap((set) => [...set])
    .some((token) => token === 'early-stage' || token === 'early');
  if (earlyStage && founder.startup.stage) {
    reasons.push({
      factor: MatchFactor.stage_fit,
      label: `Early-stage preference matches ${founder.startup.stage} stage`,
      weight: WEIGHTS[MatchFactor.stage_fit],
      evidenceId,
    });
  }

  const seen = new Set<MatchFactor>();
  const unique = reasons.filter((reason) => {
    if (seen.has(reason.factor)) return false;
    seen.add(reason.factor);
    return true;
  });
  const score = Math.min(1, unique.reduce((sum, reason) => sum + reason.weight, 0));
  return { founderId: founder.id, score, reasons: unique };
}

export async function rankFounders(sessionId: string, limit: number) {
  const profile = await prisma.userProfile.findFirst({
    where: { sessionId },
    orderBy: { createdAt: 'desc' },
    include: { facts: true },
  });
  if (!profile) throw new HttpError(404, 'NOT_FOUND', 'No profile for this session');

  const founders = await prisma.founder.findMany({
    include: { startup: true },
  });

  const ranked = founders
    .map((founder) => scoreCandidate(profile.facts, profile.location, founder))
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.founderId.localeCompare(b.founderId);
    })
    .slice(0, limit);

  await prisma.matchRanking.deleteMany({ where: { profileId: profile.id, algorithmVersion: MATCH_VERSION } });
  for (const candidate of ranked) {
    await prisma.matchRanking.create({
      data: {
        profileId: profile.id,
        founderId: candidate.founderId,
        score: candidate.score,
        algorithmVersion: MATCH_VERSION,
        reasons: { create: candidate.reasons },
      },
    });
  }

  return ranked.map((candidate) => ({
    founderId: candidate.founderId,
    score: candidate.score,
    reasons: candidate.reasons.map((reason) => ({
      factor: reason.factor,
      label: reason.label,
      weight: reason.weight,
      evidenceId: reason.evidenceId,
    })),
    explanation: candidate.reasons.length
      ? `Recommended because ${candidate.reasons.map((reason) => reason.label.toLowerCase()).join('; ')}.`
      : 'No sourced overlap found; shown only as a low-priority sample.',
  }));
}

export async function getExplanation(sessionId: string, founderId: string) {
  const profile = await prisma.userProfile.findFirst({ where: { sessionId }, orderBy: { createdAt: 'desc' } });
  if (!profile) throw new HttpError(404, 'NOT_FOUND', 'No profile for this session');
  const ranking = await prisma.matchRanking.findFirst({
    where: { profileId: profile.id, founderId, algorithmVersion: MATCH_VERSION },
    include: { reasons: true, founder: { include: { startup: true } } },
  });
  if (!ranking) throw new HttpError(404, 'NOT_FOUND', 'Ranking not found');
  return ranking;
}
