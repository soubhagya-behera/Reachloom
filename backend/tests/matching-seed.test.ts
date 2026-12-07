import { createRequire } from 'node:module';
import { MatchFactor, type ProfileFact } from '@prisma/client';
import { describe, expect, it } from 'vitest';
import { compareCandidates, scoreCandidate, type RankedCandidate } from '../src/services/matchingService.js';

const require = createRequire(import.meta.url);
const data = require('../prisma/seed-data.json') as {
  startups: {
    name: string;
    sector: string;
    stage?: string;
    location?: string;
    description: string;
    founders: { name: string; role: string; bio?: string; experience?: string }[];
  }[];
};

function fact(kind: ProfileFact['kind'], label: string): ProfileFact {
  return {
    id: `fact-${kind}-${label}`,
    profileId: 'profile-1',
    kind,
    label,
    detail: null,
    confidence: 1,
    confirmed: true,
    sourceId: null,
    createdAt: new Date('2026-12-05T00:00:00Z'),
  };
}

function seededFounder(startupName: string, founderName: string) {
  const startup = data.startups.find((item) => item.name === startupName);
  if (!startup) throw new Error(`seed startup missing: ${startupName}`);
  const founder = startup.founders.find((item) => item.name === founderName);
  if (!founder) throw new Error(`seed founder missing: ${founderName}`);
  return {
    id: `${startupName}:${founderName}`,
    name: founder.name,
    role: founder.role,
    bio: founder.bio ?? null,
    experience: founder.experience ?? null,
    background: null,
    sourceId: 'seed-source',
    startup: {
      id: startupName,
      name: startup.name,
      sector: startup.sector,
      stage: startup.stage ?? null,
      location: startup.location ?? null,
      description: startup.description,
      sourceId: 'seed-source',
    },
  };
}

describe('matching against the real seeded dataset', () => {
  it('fires shared-skill for venture capital from Siddharth Uttam\u2019s sourced bio', () => {
    const result = scoreCandidate([fact('skill', 'Venture capital')], 'Bengaluru', seededFounder('Qubera', 'Siddharth Uttam'));
    const reason = result.reasons.find((item) => item.factor === MatchFactor.shared_skill);
    expect(reason?.label).toContain('Venture capital');
    expect(reason?.evidenceId).toBe('seed-source');
  });

  it('fires shared-skill for BFSI from Ashutosh Singh\u2019s sourced experience', () => {
    const result = scoreCandidate([fact('skill', 'BFSI')], null, seededFounder('RevRag AI', 'Ashutosh Singh'));
    expect(result.reasons.some((item) => item.factor === MatchFactor.shared_skill)).toBe(true);
  });

  it('fires shared-skill for product management via the product manager alias', () => {
    const result = scoreCandidate([fact('skill', 'Product management')], null, seededFounder('Sign3', 'Arvinder Singla'));
    expect(result.reasons.some((item) => item.factor === MatchFactor.shared_skill)).toBe(true);
  });

  it('fires education overlap only for a sourced institution token', () => {
    const result = scoreCandidate([fact('education', 'IIT Bombay, B.Tech')], null, seededFounder('Qubera', 'Siddharth Uttam'));
    expect(result.reasons.some((item) => item.factor === MatchFactor.education_overlap)).toBe(true);
  });

  it('does not fire generic experience or education collisions', () => {
    const result = scoreCandidate(
      [fact('experience', 'engineer intern on a team'), fact('education', 'B.Tech Computer Science')],
      null,
      seededFounder('Qubera', 'Abhay Arya'),
    );
    expect(result.reasons.some((item) => item.factor === MatchFactor.shared_experience)).toBe(false);
    expect(result.reasons.some((item) => item.factor === MatchFactor.education_overlap)).toBe(false);
  });

  it('breaks score ties by founder name, then founder id', () => {
    const base = {
      founderId: 'b-id', founderName: 'Zara Rao', role: 'Founder', startupId: 's',
      startupName: 'S', sector: 'AI', stage: null, location: null, score: 0.5, reasons: [], explanation: '',
    } satisfies RankedCandidate;
    const other: RankedCandidate = { ...base, founderId: 'a-id', founderName: 'Asha Rao' };
    expect([base, other].sort(compareCandidates).map((item) => item.founderName)).toEqual(['Asha Rao', 'Zara Rao']);
  });
});
