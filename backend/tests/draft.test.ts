import { describe, expect, it } from 'vitest';
import { buildDraftBody, type DraftBodyInput } from '../src/services/draftService.js';

const base: DraftBodyInput = {
  founderName: 'Siddharth Uttam',
  founderRole: 'Co-founder & CEO',
  founderBio: 'IIT Bombay 2023; private equity and early-stage venture capital before co-founding Neroex.',
  founderExperience: 'Gulf Islamic Investments, Picus Capital, Neroex (CEO).',
  startupName: 'Qubera',
  startupSector: 'personal finance',
  startupDescription: 'Bengaluru personal-finance companion.',
  headline: 'Product engineer interested in fintech',
  skills: ['Venture capital', 'TypeScript'],
  interests: ['fintech'],
  reasonLabels: [],
  tone: 'concise',
};

describe('draft template honesty', () => {
  it('claims a shared thread only when match reasons exist, using their labels', () => {
    const withReasons = buildDraftBody({ ...base, reasonLabels: ['Shared skill: Venture capital', 'Location overlap: bengaluru'] });
    expect(withReasons).toContain('A shared thread stood out: shared skill: Venture capital; location overlap: bengaluru.');
  });

  it('makes no overlap claim when there are no reasons', () => {
    const without = buildDraftBody(base);
    expect(without).not.toContain('shared thread');
    expect(without).toContain('learn more about what you are building at Qubera');
  });

  it('uses sourced experience and preserves capitalization of user skills', () => {
    const body = buildDraftBody(base);
    expect(body).toContain('Your experience includes Gulf Islamic Investments, Picus Capital, Neroex (CEO).');
    expect(body).toContain('with skills in Venture capital, TypeScript');
  });

  it('does not repeat meta bios and signs off without the headline', () => {
    const body = buildDraftBody({ ...base, founderExperience: null, founderBio: 'Listed as co-founder and CEO on the official about page.' });
    expect(body).not.toContain('Listed as co-founder');
    expect(body).toContain('You are Co-founder & CEO at Qubera.');
    expect(body.trimEnd().endsWith('Best regards')).toBe(true);
  });
});
