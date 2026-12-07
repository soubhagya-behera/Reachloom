import type { Draft, FactKind, MatchItem, OutreachEvent, Profile } from '../types/contracts';

export function isNoProfileError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error ?? '');
  return message.includes('No profile');
}

export interface CompletenessCheck {
  key: string;
  label: string;
  done: boolean;
}

export interface ProfileCompleteness {
  percent: number;
  checks: CompletenessCheck[];
  doneCount: number;
  totalFacts: number;
  confirmedCount: number;
  unconfirmedCount: number;
}

const CATEGORIES: { kind: FactKind; label: string }[] = [
  { kind: 'education', label: 'Education' },
  { kind: 'experience', label: 'Experience' },
  { kind: 'skill', label: 'Skills' },
  { kind: 'interest', label: 'Interests' },
];

export function profileCompleteness(profile: Profile | null): ProfileCompleteness {
  const facts = profile?.facts ?? [];
  const confirmed = facts.filter((fact) => fact.confirmed);
  const checks: CompletenessCheck[] = [
    { key: 'headline', label: 'Headline', done: Boolean(profile?.headline.trim()) },
    { key: 'location', label: 'Location', done: Boolean(profile?.location?.trim()) },
    ...CATEGORIES.map(({ kind, label }) => ({
      key: kind,
      label,
      done: confirmed.some((fact) => fact.kind === kind),
    })),
  ];
  const doneCount = checks.filter((check) => check.done).length;
  return {
    percent: Math.round((doneCount / checks.length) * 100),
    checks,
    doneCount,
    totalFacts: facts.length,
    confirmedCount: confirmed.length,
    unconfirmedCount: facts.length - confirmed.length,
  };
}

export function topMatches(items: MatchItem[], limit = 3): MatchItem[] {
  return items
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || a.founderName.localeCompare(b.founderName) || a.founderId.localeCompare(b.founderId))
    .slice(0, limit);
}

export function draftsAwaitingReview(drafts: Draft[]): number {
  return drafts.filter((draft) => draft.status === 'drafted').length;
}

function draftTime(draft: Draft): number {
  const value = draft.updatedAt ?? draft.createdAt;
  const time = value ? new Date(value).getTime() : 0;
  return Number.isNaN(time) ? 0 : time;
}

export function draftsByAttention(drafts: Draft[]): Draft[] {
  return [...drafts].sort((a, b) => {
    const aDrafted = a.status === 'drafted' ? 0 : 1;
    const bDrafted = b.status === 'drafted' ? 0 : 1;
    return aDrafted - bDrafted || draftTime(b) - draftTime(a);
  });
}

export interface GuidedStep {
  key: string;
  label: string;
  detail: string;
  href: string;
  done: boolean;
  current: boolean;
}

export function guidedSteps(input: {
  profile: Profile | null;
  matchesTotal: number;
  drafts: Draft[];
  events: OutreachEvent[];
}): GuidedStep[] {
  const base = [
    {
      key: 'background',
      label: 'Add background',
      detail: 'Headline, education, experience, skills and interests.',
      href: '/profile',
      done: Boolean(input.profile),
    },
    {
      key: 'confirm',
      label: 'Confirm profile facts',
      detail: 'Ranking uses confirmed facts only.',
      href: '/profile',
      done: Boolean(input.profile && input.profile.facts.length > 0 && input.profile.facts.every((fact) => fact.confirmed)),
    },
    {
      key: 'discover',
      label: 'Discover relevant founders',
      detail: 'Founders with a genuine, sourced overlap score above zero.',
      href: '/matches',
      done: input.matchesTotal > 0,
    },
    {
      key: 'review-matches',
      label: 'Review matches',
      detail: 'Open a founder, check the reasons and evidence behind the score.',
      href: '/matches',
      done: input.drafts.length > 0,
    },
    {
      key: 'draft',
      label: 'Generate and edit a draft',
      detail: 'Grounded in sourced facts; your edits are never overwritten.',
      href: '/outreach',
      done: input.drafts.some((draft) => draft.version > 1),
    },
    {
      key: 'preview',
      label: 'Preview or permitted self-test',
      detail: 'Preview sends nothing. A test send goes only to your own configured address.',
      href: '/outreach',
      done: input.events.some((event) => event.type === 'test_sent'),
    },
    {
      key: 'track',
      label: 'Track outreach',
      detail: 'Record contacted, replied or follow-up state for each founder.',
      href: '/outreach',
      done: input.events.some((event) => event.type === 'contacted' || event.type === 'replied' || event.type === 'follow_up'),
    },
  ];
  const firstIncomplete = base.findIndex((step) => !step.done);
  return base.map((step, index) => ({ ...step, current: index === firstIncomplete }));
}

export interface WorkflowProgressStep {
  key: string;
  label: string;
  href: string;
  done: boolean;
  current: boolean;
}

export function workflowProgress(input: {
  profile: Profile | null;
  matchesTotal: number;
  drafts: Draft[];
  events: OutreachEvent[];
}): WorkflowProgressStep[] {
  const base = [
    { key: 'background', label: 'Background', href: '/profile', done: Boolean(input.profile) },
    { key: 'discover', label: 'Discover', href: '/matches', done: input.matchesTotal > 0 },
    { key: 'review', label: 'Review', href: '/outreach', done: input.drafts.length > 0 },
    {
      key: 'track',
      label: 'Track',
      href: '/outreach',
      done: input.events.some((event) => event.type === 'contacted' || event.type === 'replied' || event.type === 'follow_up'),
    },
  ];
  const firstIncomplete = base.findIndex((step) => !step.done);
  return base.map((step, index) => ({ ...step, current: index === firstIncomplete }));
}

export function formatTimestamp(value: string | undefined): string {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleString();
}
