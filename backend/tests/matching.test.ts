import { MatchFactor, type ProfileFact } from '@prisma/client';
import { describe, expect, it } from 'vitest';
import { scoreCandidate } from '../src/services/matchingService.js';

function fact(kind: ProfileFact['kind'], label: string, detail?: string): ProfileFact {
  return {
    id: `fact-${kind}-${label}`,
    profileId: 'profile-1',
    kind,
    label,
    detail: detail ?? null,
    confidence: 1,
    confirmed: true,
    sourceId: null,
    createdAt: new Date('2026-12-05T00:00:00Z'),
  };
}

const founder = {
  id: 'founder-1',
  name: 'Asha Rao',
  bio: 'Building consumer AI products for India.',
  experience: 'Former React frontend engineer and IIT Delhi alumnus.',
  background: null,
  sourceId: 'source-1',
  startup: {
    id: 'startup-1',
    name: 'Example Labs',
    sector: 'consumer AI',
    stage: 'seed',
    location: 'Bengaluru',
    description: 'Personalised consumer AI tools.',
    sourceId: 'source-2',
  },
};

describe('deterministic matching', () => {
  const facts = [
    fact('skill', 'React'),
    fact('interest', 'consumer AI'),
    fact('interest', 'early-stage'),
    fact('experience', 'frontend', 'Bengaluru'),
    fact('education', 'B.Tech IIT Delhi'),
  ];

  it('produces a reproducible weighted score', () => {
    const first = scoreCandidate(facts, 'Bengaluru', founder);
    const second = scoreCandidate(facts, 'Bengaluru', founder);
    expect(first).toEqual(second);
    expect(first.score).toBe(1);
  });

  it('explains each factor and cites evidence', () => {
    const result = scoreCandidate(facts, 'Bengaluru', founder);
    expect(result.reasons.map((reason) => reason.factor)).toContain(MatchFactor.shared_skill);
    expect(result.reasons.every((reason) => reason.weight > 0 && reason.evidenceId !== null)).toBe(true);
  });

  it('returns zero score with no overlap', () => {
    const result = scoreCandidate([fact('skill', 'fortran')], 'Delhi', founder);
    expect(result.score).toBe(0);
    expect(result.reasons).toHaveLength(0);
  });

  it('shows surface words, not singularized stems, in reason labels', () => {
    const result = scoreCandidate(
      [fact('experience', 'Engineer', 'Built technologies for payments')],
      'Bengaluru',
      { ...founder, experience: 'Leads technologies teams.', bio: 'Technologies leader.' },
    );
    const domainReason = result.reasons.find((reason) => reason.factor === MatchFactor.shared_experience);
    expect(domainReason?.label).toContain('technologies');
    expect(domainReason?.label).not.toContain('technologie ');
    expect(domainReason?.label).not.toMatch(/technologie$/);
  });
});
