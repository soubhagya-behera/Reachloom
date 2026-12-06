import { describe, expect, it } from 'vitest';
import {
  buildDraftBody,
  buildSubject,
  humanizeMatch,
  type DraftBodyInput,
} from '../src/services/draftService.js';

const base: DraftBodyInput = {
  founderName: 'Siddharth Uttam',
  founderRole: 'Co-founder & CEO',
  founderExperience: 'Gulf Islamic Investments, Picus Capital, Neroex (CEO).',
  startupName: 'Qubera',
  startupDescription: 'Bengaluru personal-finance companion.',
  headline: 'Product engineer interested in venture-backed fintech and consumer AI',
  experiences: [],
  skills: ['Venture capital', 'TypeScript'],
  candidateName: 'Alex Sharma',
  overlapSentence: null,
  tone: 'concise',
};

const INTERNAL_TERMS = /shared (skill|experience|education)|experience domain|location overlap|early-stage preference|shared thread|Quick note/i;

describe('draft template honesty and quality', () => {
  it('makes no overlap claim when there is no meaningful match', () => {
    const body = buildDraftBody(base);
    expect(body).not.toContain('shared thread');
    expect(body).toContain("I'm reaching out to learn more about what you're building at Qubera.");
  });

  it('keeps skills labelled as skills and experience labelled as experience', () => {
    const body = buildDraftBody(base);
    expect(body).toContain('My skills include TypeScript and Venture capital.');
    expect(body).not.toContain('My experience includes TypeScript');
    expect(body).not.toContain('My experience includes Venture capital');
  });

  it('renders experience facts only from experience facts, never from skills', () => {
    const body = buildDraftBody({
      ...base,
      headline: 'Recent graduate looking for opportunities',
      experiences: ['Customer service associate'],
      skills: ['Communication'],
    });
    expect(body).toContain('My experience includes Customer service associate.');
    expect(body).toContain('My skills include Communication.');
    expect(body).not.toContain('My experience includes Communication');
    expect(body).not.toContain('..');
    expect(body).not.toContain('Fresher');
  });

  it('uses the role line when founder experience is a fragment, not an employer list', () => {
    const body = buildDraftBody({
      ...base,
      founderName: 'Ashutosh Singh',
      founderRole: 'CEO & Co-Founder',
      founderExperience: 'BFSI operators before founding RevRag AI.',
      startupName: 'RevRag AI',
    });
    expect(body).toContain("I saw you're CEO & Co-Founder at RevRag AI.");
    expect(body).not.toContain('BFSI operators before founding');
  });

  it('lowercases the startup description fragment after the em dash intro', () => {
    const body = buildDraftBody({
      ...base,
      startupName: 'RevRag AI',
      startupDescription: 'Builds AI agents for Indian BFSI apps. Extra detail here.',
    });
    expect(body).toContain('I came across RevRag AI — builds AI agents for Indian BFSI apps.');
    expect(body).not.toContain('— Builds');
  });

  it('uses employer-list founder experience verbatim', () => {
    const body = buildDraftBody(base);
    expect(body).toContain('Your experience includes Gulf Islamic Investments, Picus Capital, Neroex (CEO).');
  });

  it('falls back to the role line without founder experience and signs off with the candidate name', () => {
    const body = buildDraftBody({ ...base, founderExperience: null });
    expect(body).toContain("I saw you're Co-founder & CEO at Qubera.");
    expect(body.trimEnd().endsWith('Best regards,\nAlex Sharma')).toBe(true);
  });

  it('signs off without a name when no candidate name is available', () => {
    const body = buildDraftBody({ ...base, candidateName: null });
    expect(body.trimEnd().endsWith('Best regards')).toBe(true);
    expect(body).not.toContain('Alex Sharma');
  });

  it('preserves headline casing and avoids double periods (proper nouns, trailing full stops)', () => {
    const body = buildDraftBody({
      ...base,
      headline: 'Python Developer interested in AI related software work.',
      experiences: ['Seeree Services PVT. LTD.'],
      skills: ['Python'],
    });
    expect(body).toContain("I'm a Python Developer interested in AI related software work.");
    expect(body).toContain('My experience includes Seeree Services PVT. LTD.');
    expect(body).not.toContain('..');
    expect(body).not.toContain('python Developer');
  });

  it('writes a grammatical candidate introduction from a noun-phrase headline', () => {
    const body = buildDraftBody({
      ...base,
      headline: 'Product engineer interested in venture-backed fintech and consumer AI',
      experiences: ['Frontend engineer intern'],
      skills: ['Venture capital', 'Product management', 'TypeScript', 'React'],
    });
    expect(body).toContain("I'm a Product engineer interested in venture-backed fintech and consumer AI.");
    expect(body).toContain('My experience includes Frontend engineer intern.');
    expect(body).toContain('My skills include Product management, React, TypeScript and Venture capital.');
    expect(body).not.toContain('My background is Product engineer');
    expect(body).not.toContain('My experience includes Product management');
  });

  it('does not force raw interest labels into an "interested in ..." clause', () => {
    const body = buildDraftBody({
      ...base,
      headline: 'Recent graduate looking for opportunities',
      experiences: ['Customer service associate'],
      skills: ['Communication'],
    });
    expect(body).toContain("I'm a Recent graduate looking for opportunities.");
    expect(body).not.toContain('interested in Fresher');
  });

  it('never leaks internal matching terminology into the email body', () => {
    const strong = buildDraftBody({
      ...base,
      overlapSentence: humanizeMatch(
        [
          { factor: 'shared_skill', label: 'Shared skill: Venture capital' },
          { factor: 'location', label: 'Location overlap: bengaluru' },
        ],
        { startupName: 'Qubera', startupSector: 'personal finance' },
      ).overlapSentence,
    });
    const weak = buildDraftBody(base);
    for (const body of [strong, weak]) {
      expect(body).not.toMatch(INTERNAL_TERMS);
    }
  });

  it('humanizes a shared-skill reason without exposing the factor label or inventing activity', () => {
    const { overlapSentence, sharedSkill } = humanizeMatch(
      [{ factor: 'shared_skill', label: 'Shared skill: Venture capital' }],
      { startupName: 'Qubera', startupSector: 'personal finance' },
    );
    expect(sharedSkill).toBe('Venture capital');
    expect(overlapSentence).toContain("Qubera's work around Venture capital, which is part of my background.");
    expect(overlapSentence).not.toContain('Shared skill');
    expect(overlapSentence).not.toContain('following');
  });

  it('humanizes a sector-interest reason as an interest, not an activity claim', () => {
    const { overlapSentence, sharedSkill } = humanizeMatch(
      [{ factor: 'sector_interest', label: 'Your interest in fintech matches RevRag AI' }],
      { startupName: 'RevRag AI', startupSector: 'fintech AI' },
    );
    expect(sharedSkill).toBeNull();
    expect(overlapSentence).toBe("Fintech AI is an area I'm interested in, and RevRag AI stood out.");
    expect(overlapSentence).not.toContain('following');
    expect(overlapSentence).not.toContain('Your interest in');
  });

  it('treats weak domain/location-only matches as neutral (no overlap claim)', () => {
    const { overlapSentence, sharedSkill } = humanizeMatch(
      [
        { factor: 'shared_experience', label: 'Shared experience domain: service' },
        { factor: 'location', label: 'Location overlap: bengaluru' },
      ],
      { startupName: 'Board Infinity', startupSector: 'career tech' },
    );
    expect(overlapSentence).toBeNull();
    expect(sharedSkill).toBeNull();
  });

  it('builds natural cold subjects and never prefixes them with Re:', () => {
    expect(buildSubject({ startupName: 'Qubera', sharedSkill: 'Venture capital' })).toBe('Your work in Venture capital — brief intro');
    expect(buildSubject({ startupName: 'Qubera', sharedSkill: null })).toBe('Introduction — Qubera');
    for (const subject of [
      buildSubject({ startupName: 'Qubera', sharedSkill: 'Venture capital' }),
      buildSubject({ startupName: 'Board Infinity', sharedSkill: null }),
    ]) {
      expect(subject.toLowerCase().startsWith('re:')).toBe(false);
    }
  });

  it('omits filler openers for concise and direct tones', () => {
    for (const tone of ['concise', 'direct'] as const) {
      const body = buildDraftBody({ ...base, tone });
      expect(body).not.toContain('Quick note');
      expect(body).not.toContain('Getting straight to the point');
      expect(body).toContain('Hi Siddharth,');
    }
    expect(buildDraftBody({ ...base, tone: 'warm' })).toContain("Hope you're well.");
  });
});
