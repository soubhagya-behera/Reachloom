import { draftsAwaitingReview, draftsByAttention, guidedSteps, profileCompleteness, topMatches, workflowProgress } from './dashboard';
import type { Draft, MatchItem, Profile, ProfileFact } from '../types/contracts';

function fact(kind: ProfileFact['kind'], label: string, confirmed = true): ProfileFact {
  return { id: `${kind}-${label}`, kind, label, detail: null, confidence: 1, confirmed };
}

function profile(facts: ProfileFact[], overrides: Partial<Profile> = {}): Profile {
  return { id: 'p1', headline: 'Product engineer', location: 'Bengaluru', summary: null, source: 'manual', facts, ...overrides };
}

function match(name: string, score: number): MatchItem {
  return {
    founderId: `f-${name}`,
    founderName: name,
    role: 'Co-founder',
    startupId: `s-${name}`,
    startupName: `${name} Labs`,
    sector: 'fintech',
    stage: 'seed',
    location: 'Bengaluru',
    score,
    reasons: [],
    explanation: '',
  };
}

function draft(overrides: Partial<Draft> = {}): Draft {
  return {
    id: 'd1',
    founderId: 'f1',
    subject: 'Hi',
    body: 'Body',
    version: 1,
    mode: 'template',
    status: 'drafted',
    updatedAt: '2026-12-06T10:00:00.000Z',
    ...overrides,
  };
}

test('completeness is 0% with no profile and counts only confirmed facts', () => {
  expect(profileCompleteness(null).percent).toBe(0);
  const partial = profile([fact('skill', 'React'), fact('interest', 'fintech', false)], { location: null });
  const result = profileCompleteness(partial);
  expect(result.checks.map((check) => check.done)).toEqual([true, false, false, false, true, false]);
  expect(result.percent).toBe(33);
  expect(result.unconfirmedCount).toBe(1);
});

test('completeness reaches 100% when every check has a confirmed fact', () => {
  const full = profile([fact('education', 'B.Tech'), fact('experience', 'Intern'), fact('skill', 'React'), fact('interest', 'fintech')]);
  expect(profileCompleteness(full).percent).toBe(100);
});

test('topMatches excludes zero scores, orders by score then name, and caps at three', () => {
  const items = [match('Zeta Rao', 0.5), match('Zero Zed', 0), match('Asha Verma', 0.5), match('Mira Shah', 0.9), match('Low Lin', 0.1)];
  expect(topMatches(items).map((item) => item.founderName)).toEqual(['Mira Shah', 'Asha Verma', 'Zeta Rao']);
});

test('draft counts and attention order put drafted drafts first, newest first', () => {
  const drafts = [
    draft({ id: 'old-contacted', status: 'contacted', updatedAt: '2026-12-07T10:00:00.000Z' }),
    draft({ id: 'newer-drafted', updatedAt: '2026-12-06T12:00:00.000Z' }),
    draft({ id: 'older-drafted', updatedAt: '2026-12-06T09:00:00.000Z' }),
  ];
  expect(draftsAwaitingReview(drafts)).toBe(2);
  expect(draftsByAttention(drafts).map((item) => item.id)).toEqual(['newer-drafted', 'older-drafted', 'old-contacted']);
});

test('guided steps mark the first incomplete step current and later signals done', () => {
  const steps = guidedSteps({
    profile: profile([fact('skill', 'React', false)]),
    matchesTotal: 4,
    drafts: [draft({ version: 2 })],
    events: [{ id: 'e1', founderId: 'f1', founderName: 'Asha', startupName: 'Labs', type: 'contacted', occurredAt: '2026-12-06T00:00:00.000Z', note: null }],
  });
  expect(steps.map((step) => step.done)).toEqual([true, false, true, true, true, false, true]);
  expect(steps.find((step) => step.current)?.key).toBe('confirm');
});

test('workflow progress for an empty workspace starts at Background', () => {
  const progress = workflowProgress({ profile: null, matchesTotal: 0, drafts: [], events: [] });
  expect(progress.map((step) => [step.label, step.done, step.current])).toEqual([
    ['Background', false, true],
    ['Discover', false, false],
    ['Review', false, false],
    ['Track', false, false],
  ]);
});
