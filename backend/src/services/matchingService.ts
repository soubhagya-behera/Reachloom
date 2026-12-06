import { MatchFactor, type ProfileFact } from '@prisma/client';
import { prisma } from '../db/client.js';
import { HttpError } from '../errors.js';
import { requireProfile } from './profileService.js';

export const MATCH_VERSION = 'deterministic-v1';

const WEIGHTS = {
  [MatchFactor.shared_skill]: 0.3,
  [MatchFactor.sector_interest]: 0.25,
  [MatchFactor.shared_experience]: 0.15,
  [MatchFactor.education_overlap]: 0.1,
  [MatchFactor.location]: 0.1,
  [MatchFactor.stage_fit]: 0.1,
} as const;

const STOPWORDS = new Set([
  'the', 'and', 'for', 'with', 'from', 'this', 'that', 'are', 'was', 'were', 'have', 'has', 'had',
  'will', 'would', 'our', 'your', 'their', 'into', 'about', 'over', 'under', 'been', 'being',
  'also', 'more', 'most', 'other', 'than', 'then', 'very', 'such', 'each', 'both',
]);

const GENERIC_EXPERIENCE_WORDS = new Set([
  ...STOPWORDS,
  'engineer', 'engineering', 'developer', 'software', 'intern', 'internship', 'team', 'founding',
  'founder', 'cofounder', 'lead', 'leading', 'led', 'manager', 'management', 'company', 'startup',
  'work', 'working', 'experience', 'years', 'year', 'built', 'building', 'build', 'role', 'position',
  'job', 'current', 'previously', 'former', 'products', 'product',
]);

const INSTITUTION_TOKENS = new Map<string, string>([
  ['iit', 'IIT'],
  ['iim', 'IIM'],
  ['bits', 'BITS'],
  ['bit', 'BIT'],
  ['mit', 'MIT'],
  ['stanford', 'Stanford'],
  ['harvard', 'Harvard'],
  ['oxford', 'Oxford'],
  ['cambridge', 'Cambridge'],
]);

function singularize(token: string): string {
  if (token.length > 3 && token.endsWith('s') && !token.endsWith('ss')) return token.slice(0, -1);
  return token;
}

export function normalizeText(value: string | null | undefined): string {
  return (value ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9+#]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function tokenize(value: string | null | undefined, excluded?: Set<string>): Set<string> {
  const tokens = new Set<string>();
  for (const raw of normalizeText(value).split(' ')) {
    const token = singularize(raw.trim());
    if (token.length <= 2) continue;
    if (excluded?.has(token)) continue;
    tokens.add(token);
  }
  return tokens;
}

function surfaceWordFor(token: string, texts: (string | null | undefined)[]): string | null {
  for (const text of texts) {
    for (const word of (text ?? '').split(/[^A-Za-z0-9+#]+/)) {
      if (word.toLowerCase().startsWith(token)) return word;
    }
  }
  return null;
}

function phraseKey(value: string): string {
  return [...tokenize(value)].sort().join(' ');
}

const SKILL_SIGNAL_PHRASES = [
  'typescript', 'javascript', 'react', 'node.js', 'nodejs', 'express', 'postgresql', 'postgres',
  'prisma', 'tailwind', 'python', 'java', 'sql', 'docker', 'aws', 'git', 'figma',
  'machine learning', 'data analysis',
  'product management', 'venture capital', 'private equity', 'fintech', 'bfsi', 'payments',
  'banking', 'lending', 'insurance', 'consumer ai', 'voice ai',
].map(phraseKey);

const SKILL_ALIASES = new Map<string, string[]>([
  [phraseKey('product management'), ['product manager']],
]);

interface EvidenceRef {
  id: string;
  title: string;
  url: string;
}

interface ReasonInput {
  factor: MatchFactor;
  label: string;
  weight: number;
  evidenceId: string | null;
  evidence: EvidenceRef | null;
}

export interface RankedCandidate {
  founderId: string;
  founderName: string;
  role: string;
  startupId: string;
  startupName: string;
  sector: string;
  stage: string | null;
  location: string | null;
  score: number;
  reasons: ReasonInput[];
  explanation: string;
}

export function compareCandidates(a: RankedCandidate, b: RankedCandidate): number {
  if (b.score !== a.score) return b.score - a.score;
  const byName = a.founderName.localeCompare(b.founderName);
  if (byName !== 0) return byName;
  return a.founderId.localeCompare(b.founderId);
}

type FounderInput = {
  id: string;
  name: string;
  role: string;
  bio: string | null;
  experience: string | null;
  background: string | null;
  sourceId: string | null;
  source?: EvidenceRef | null;
  startup: {
    id: string;
    name: string;
    sector: string;
    stage: string | null;
    location: string | null;
    description: string;
    sourceId: string | null;
    source?: EvidenceRef | null;
  };
};

export function scoreCandidate(
  facts: ProfileFact[],
  profileLocation: string | null | undefined,
  founder: FounderInput,
): RankedCandidate {
  const founderText = [founder.bio, founder.experience, founder.background].join(' ');
  const startupText = [founder.startup.sector, founder.startup.description, founder.startup.stage].join(' ');
  const founderTokens = tokenize(founderText);
  const startupTokens = tokenize(startupText);
  const allTokens = new Set([...founderTokens, ...startupTokens]);
  const evidenceId = founder.sourceId ?? founder.startup.sourceId;
  const evidence = founder.source ?? founder.startup.source ?? null;
  const reasons: ReasonInput[] = [];

  const pushReason = (factor: MatchFactor, label: string) => {
    if (reasons.some((reason) => reason.factor === factor)) return;
    reasons.push({ factor, label, weight: WEIGHTS[factor], evidenceId, evidence });
  };

  for (const fact of facts.filter((item) => item.kind === 'skill')) {
    const key = phraseKey(fact.label);
    if (!SKILL_SIGNAL_PHRASES.includes(key) && !SKILL_ALIASES.has(key)) continue;
    const wanted = tokenize(fact.label);
    const direct = wanted.size > 0 && [...wanted].every((token) => allTokens.has(token));
    const aliasHit = (SKILL_ALIASES.get(key) ?? []).some((alias) => {
      const aliasTokens = tokenize(alias);
      return aliasTokens.size > 0 && [...aliasTokens].every((token) => allTokens.has(token));
    });
    if (direct || aliasHit) {
      pushReason(MatchFactor.shared_skill, `Shared skill: ${fact.label.trim()}`);
      break;
    }
  }

  const interestTokens = new Set<string>();
  for (const fact of facts.filter((item) => item.kind === 'interest')) {
    for (const token of tokenize(fact.label, STOPWORDS)) interestTokens.add(token);
  }
  const interestToken = [...interestTokens].find((token) => startupTokens.has(token));
  if (interestToken) {
    const display =
      surfaceWordFor(interestToken, [...facts.filter((item) => item.kind === 'interest').map((item) => item.label), startupText]) ??
      interestToken;
    pushReason(MatchFactor.sector_interest, `Your interest in ${display} matches ${founder.startup.name}`);
  }

  const experienceTokens = new Set<string>();
  for (const fact of facts.filter((item) => item.kind === 'experience')) {
    for (const token of tokenize(fact.label, GENERIC_EXPERIENCE_WORDS)) experienceTokens.add(token);
    for (const token of tokenize(fact.detail, GENERIC_EXPERIENCE_WORDS)) experienceTokens.add(token);
  }
  const experienceToken = [...experienceTokens].find((token) => founderTokens.has(token));
  if (experienceToken) {
    const display =
      surfaceWordFor(experienceToken, [
        ...facts.filter((item) => item.kind === 'experience').flatMap((item) => [item.label, item.detail]),
        founderText,
      ]) ?? experienceToken;
    pushReason(MatchFactor.shared_experience, `Shared experience domain: ${display}`);
  }

  const educationTokens = new Set<string>();
  for (const fact of facts.filter((item) => item.kind === 'education')) {
    for (const token of tokenize(fact.label, STOPWORDS)) educationTokens.add(token);
  }
  for (const token of educationTokens) {
    const display = INSTITUTION_TOKENS.get(token);
    if (display && founderTokens.has(token)) {
      pushReason(MatchFactor.education_overlap, `Education overlap: ${display}`);
      break;
    }
  }

  const profileLocationTokens = tokenize(profileLocation, STOPWORDS);
  const startupLocationTokens = tokenize(founder.startup.location, STOPWORDS);
  const locationToken = [...profileLocationTokens].find((token) => startupLocationTokens.has(token));
  if (locationToken) {
    const display = surfaceWordFor(locationToken, [profileLocation, founder.startup.location]) ?? locationToken;
    pushReason(MatchFactor.location, `Location overlap: ${display}`);
  }

  const wantsEarlyStage = [...interestTokens].includes('early');
  if (wantsEarlyStage && founder.startup.stage) {
    pushReason(MatchFactor.stage_fit, `Early-stage preference matches ${founder.startup.stage} stage`);
  }

  const score = Math.min(1, reasons.reduce((sum, reason) => sum + reason.weight, 0));
  return {
    founderId: founder.id,
    founderName: founder.name,
    role: founder.role,
    startupId: founder.startup.id,
    startupName: founder.startup.name,
    sector: founder.startup.sector,
    stage: founder.startup.stage,
    location: founder.startup.location,
    score,
    reasons,
    explanation: reasons.length
      ? `Recommended because ${reasons.map((reason) => reason.label.charAt(0).toLowerCase() + reason.label.slice(1)).join('; ')}.`
      : 'No sourced overlap found.',
  };
}

async function confirmedFactsForSession(sessionId: string) {
  const profile = await requireProfile(sessionId);
  return { profile, facts: profile.facts.filter((fact) => fact.confirmed) };
}

export async function rankFounders(sessionId: string, limit: number, page = 1) {
  const { profile, facts } = await confirmedFactsForSession(sessionId);
  const founders = await prisma.founder.findMany({
    include: { startup: { include: { source: true } }, source: true },
  });

  const ranked = founders
    .map((founder) => scoreCandidate(facts, profile.location, founder))
    .filter((candidate) => candidate.score > 0)
    .sort(compareCandidates);

  const start = (page - 1) * limit;
  return {
    items: ranked.slice(start, start + limit),
    page,
    limit,
    total: ranked.length,
  };
}

export async function getExplanation(sessionId: string, founderId: string) {
  const { profile, facts } = await confirmedFactsForSession(sessionId);
  const founder = await prisma.founder.findUnique({
    where: { id: founderId },
    include: { startup: { include: { source: true } }, source: true },
  });
  if (!founder) throw new HttpError(404, 'NOT_FOUND', 'Founder not found');
  return scoreCandidate(facts, profile.location, founder);
}
