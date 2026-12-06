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

describe('structured resume extraction', () => {
  const structuredCv = `
Jane Developer
Full-stack software engineer crafting delightful web experiences for startups and scale-ups across the world with a passion for quality, clean architecture and measurable impact everywhere.
Education
B.Tech Computer Science | IIT Delhi | 2020 - 2024 | CGPA: 8.7
Experience
Software Engineer at Acme Technologies | Jan 2023 - Present | Pune, India
• Built checkout features with React and TypeScript
• Cut page load time by 40%
Projects
Reachloom | React, TypeScript, PostgreSQL | https://github.com/jane/reachloom
A founder-discovery tool that ranks startups with explainable scoring and rich evidence citations for every recommendation made.
Skills
Languages: TypeScript, Python, PostgreSQL, postgres
Tools: Docker, Git
Certifications
AWS Certified Cloud Practitioner by Amazon Web Services | 2024
Open Source Contributions
Contributed to React Docs | Documentation contributor | https://github.com/facebook/react
Interests
consumer AI, fintech
Contact: jane@example.com`;

  const facts = extractFactsFromText(structuredCv);
  const byKind = (kind: string) => facts.filter((fact) => fact.kind === kind);

  it('parses education into degree, institution, years and grade without inventing fields', () => {
    const education = byKind('education');
    expect(education).toHaveLength(1);
    expect(education[0].label).toContain('B.Tech Computer Science');
    expect(education[0].organization).toBe('IIT Delhi');
    expect(education[0].grade).toBe('8.7');
    expect(education[0].startLabel).toBe('2020');
    expect(education[0].endLabel).toBe('2024');
  });

  it('parses experience title/company/dates/location and appends bullets as description', () => {
    const experience = byKind('experience');
    const acme = experience.find((fact) => fact.label.includes('Acme Technologies'));
    expect(acme).toBeDefined();
    expect(acme?.organization).toBe('Acme Technologies');
    expect(acme?.startLabel).toBe('Jan 2023');
    expect(acme?.location).toBe('Pune, India');
    expect(acme?.description).toContain('Built checkout features');
    expect(acme?.description).toContain('40%');
    // The generic headline sentence is never a confident experience record.
    const headlineFacts = experience.filter((fact) => fact.label.toLowerCase().includes('crafting delightful'));
    expect(headlineFacts.every((fact) => fact.confidence < 0.5)).toBe(true);
  });

  it('classifies projects separately with technologies, URL and description', () => {
    const projects = byKind('project');
    expect(projects).toHaveLength(1);
    expect(projects[0].label).toBe('Reachloom');
    expect(projects[0].technologies).toEqual(expect.arrayContaining(['react', 'typescript', 'postgresql']));
    expect(projects[0].url).toBe('https://github.com/jane/reachloom');
    expect(projects[0].description).toContain('founder-discovery');
  });

  it('normalizes duplicate skills across aliases and preserves skill groups', () => {
    const skills = byKind('skill');
    expect(skills.filter((fact) => fact.label === 'postgresql')).toHaveLength(1);
    expect(skills.find((fact) => fact.label === 'typescript')?.category).toBe('Languages');
    expect(skills.find((fact) => fact.label === 'docker')?.category).toBe('Tools');
  });

  it('parses certifications and open-source contributions as structured records', () => {
    const certifications = byKind('certification');
    expect(certifications).toHaveLength(1);
    expect(certifications[0].label).toContain('AWS Certified Cloud Practitioner');
    expect(certifications[0].organization).toBe('Amazon Web Services');
    expect(certifications[0].startLabel).toBe('2024');

    const opensource = byKind('opensource');
    expect(opensource).toHaveLength(1);
    expect(opensource[0].label).toBe('facebook/react');
    expect(opensource[0].organization).toBe('facebook');
    expect(opensource[0].url).toBe('https://github.com/facebook/react');
    expect(opensource[0].description).toContain('React Docs');
  });

  it('keeps interests as individual topics and retains no contact PII in labels', () => {
    expect(byKind('interest').map((fact) => fact.label)).toEqual(expect.arrayContaining(['consumer AI', 'fintech']));
    expect(facts.some((fact) => fact.label.includes('@'))).toBe(false);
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
