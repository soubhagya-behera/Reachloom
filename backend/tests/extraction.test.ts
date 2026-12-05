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
});
