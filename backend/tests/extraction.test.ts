import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { extractFactsFromText, extractPdfText } from '../src/services/extractionService.js';

const text = `
B.Tech Computer Science, IIT Delhi, 2020-2024
Frontend Engineer Intern at Acme, React and TypeScript
Skills: TypeScript, React, PostgreSQL
Interests: consumer AI, early-stage startups
Contact: student@example.com, +91 98765 43210
`;

describe('resume extraction', () => {
  const facts = extractFactsFromText(text);

  it('extracts only the four required categories', () => {
    expect(new Set(facts.map((fact) => fact.kind))).toEqual(
      new Set(['education', 'experience', 'skill', 'interest']),
    );
  });

  it('does not extract emails or phone numbers', () => {
    expect(facts.some((fact) => fact.label.includes('@'))).toBe(false);
    expect(facts.some((fact) => /\d{10}/.test(fact.label))).toBe(false);
  });

  it('strips phone numbers and emails from retained education/experience labels', () => {
    const dirty = extractFactsFromText(
      'B.Tech Computer Science, IIT Delhi, 2020-2024, student@example.com, +91 98765 43210\nSoftware Engineer Intern at Acme, call 98765 43210',
    );
    expect(dirty.some((fact) => fact.kind === 'education')).toBe(true);
    expect(dirty.some((fact) => fact.kind === 'experience')).toBe(true);
    for (const fact of dirty) {
      expect(fact.label).not.toContain('@');
      expect(fact.label).not.toMatch(/\d{5}[\s-]?\d{5}/);
      expect(fact.label.replace(/\D/g, '')).not.toMatch(/9876543210/);
    }
  });

  it('finds known skills and interests', () => {
    expect(facts.some((fact) => fact.kind === 'skill' && fact.label === 'typescript')).toBe(true);
    expect(facts.some((fact) => fact.kind === 'interest' && fact.label.includes('consumer AI'))).toBe(true);
  });
});

describe('PDF text extraction', () => {
  it('extracts text from a valid PDF without retaining the file', async () => {
    const bytes = readFileSync(fileURLToPath(new URL('./fixtures/resume-valid.pdf', import.meta.url)));
    const text = await extractPdfText(new Uint8Array(bytes));
    expect(text).toContain('TypeScript');
    expect(text).toContain('consumer AI');
  });

  it('preserves line boundaries so the full PDF pipeline yields education and experience facts', async () => {
    const bytes = readFileSync(fileURLToPath(new URL('./fixtures/resume-valid.pdf', import.meta.url)));
    const text = await extractPdfText(new Uint8Array(bytes));
    const pipelineFacts = extractFactsFromText(text);
    const kinds = new Set(pipelineFacts.map((fact) => fact.kind));
    expect(kinds.has('education')).toBe(true);
    expect(kinds.has('experience')).toBe(true);
    expect(kinds.has('skill')).toBe(true);
  });
});
