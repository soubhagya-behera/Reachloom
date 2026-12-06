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
    expect(facts.some((fact) => fact.kind === 'skill' && fact.label === 'TypeScript')).toBe(true);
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
    expect(projects[0].technologies).toEqual(expect.arrayContaining(['React.js', 'TypeScript', 'PostgreSQL']));
    expect(projects[0].url).toBe('https://github.com/jane/reachloom');
    expect(projects[0].description).toContain('founder-discovery');
  });

  it('normalizes duplicate skills across aliases and preserves skill groups', () => {
    const skills = byKind('skill');
    expect(skills.filter((fact) => fact.label === 'PostgreSQL')).toHaveLength(1);
    expect(skills.find((fact) => fact.label === 'TypeScript')?.category).toBe('Languages');
    expect(skills.find((fact) => fact.label === 'Docker')?.category).toBe('Tools');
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

describe('golden real-CV extraction (sanitized fixture)', () => {
  const goldenText = readFileSync(fileURLToPath(new URL('./fixtures/real-cv-text.txt', import.meta.url)), 'utf8');
  const facts = extractFactsFromText(goldenText);
  const byKind = (kind: string) => facts.filter((fact) => fact.kind === kind);

  it('groups the Seeree Services internship into one experience record with achievements attached', () => {
    const experience = byKind('experience');
    expect(experience).toHaveLength(1);
    expect(experience[0].label).toContain('Seeree Services');
    expect(experience[0].organization).toContain('Seeree Services');
    expect(experience[0].location).toContain('Bhubaneswar');
    expect(experience[0].description).toContain('Built Spring Boot banking workflows');
    expect(experience[0].description).toContain('transaction business logic');
    expect(experience[0].description).not.toContain('business • logic');
    expect(experience[0].description).toContain('80%+');
    expect(experience[0].description).not.toContain('Apr. 2026');
  });

  it('never turns the headline, contact links or location line into separate records', () => {
    expect(byKind('experience').some((fact) => fact.label.includes('Backend Engineering'))).toBe(false);
    expect(facts.some((fact) => /linkedin/i.test(fact.label))).toBe(false);
    expect(byKind('project').some((fact) => /portfolio/i.test(fact.label))).toBe(false);
    expect(byKind('experience').some((fact) => /^Bhubaneswar/.test(fact.label))).toBe(false);
    expect(byKind('experience').some((fact) => /Open-Source Contributor/i.test(fact.label))).toBe(false);
  });

  it('creates exactly four project records with technologies and grouped descriptions', () => {
    const projects = byKind('project');
    expect(projects.map((fact) => fact.label)).toEqual(
      expect.arrayContaining(['Systivex', 'FlashReserve', 'DevScout AI', 'SoubhNiyam']),
    );
    expect(projects).toHaveLength(4);
    const systivex = projects.find((fact) => fact.label === 'Systivex')!;
    expect(systivex.technologies).toEqual(expect.arrayContaining(['PostgreSQL', 'React.js', 'Java 21']));
    expect(systivex.description).toContain('Architected a modular-monolith');
    expect(systivex.description).not.toContain('§');
    const flashReserve = projects.find((fact) => fact.label === 'FlashReserve')!;
    expect(flashReserve.description).toContain('overselling');
    expect(flashReserve.description).not.toContain('Live Demo');
  });

  it('groups MCA education into one coherent record', () => {
    const education = byKind('education');
    expect(education).toHaveLength(1);
    expect(education[0].label).toContain('Master of Computer Applications (MCA)');
    expect(education[0].organization).toContain('United School of Business Management');
    expect(education[0].grade).toBe('8.3');
    expect(education[0].startLabel).toBe('2024');
    expect(education[0].endLabel).toBe('2026');
  });

  it('keeps the two certifications separate', () => {
    const certifications = byKind('certification');
    expect(certifications).toHaveLength(2);
    expect(certifications.map((fact) => fact.label)).toEqual(
      expect.arrayContaining(['Cloud Computing', 'Introduction to Generative AI']),
    );
    expect(certifications.find((fact) => fact.label === 'Cloud Computing')?.organization).toBe('NPTEL');
  });

  it('classifies open-source contributions as opensource records, not employment', () => {
    const opensource = byKind('opensource');
    expect(opensource.length).toBeGreaterThanOrEqual(4);
    expect(opensource.map((fact) => fact.label)).toEqual(expect.arrayContaining(['Kestra', 'Quarkus']));
    const byLabel = (label: string) => opensource.find((fact) => fact.label === label);
    expect(byLabel('Kestra')?.description).toContain('Avro');
    expect(byLabel('Kestra')?.description).not.toContain('Streamshub PR');
    expect(byLabel('Streamshub Console')?.description).toContain('Streamshub PR');
    expect(byLabel('Streamshub Console')?.description).not.toContain('Kestra PR');
    expect(byLabel('Quarkus')?.description).toContain('Quarkus #57221');
    expect(byLabel('Quarkus')?.description).not.toContain('MCP Java Testkit');
    expect(byLabel('MCP Java Testkit')?.description).toContain('MCP Java Testkit #25');
    expect(byLabel('MCP Java Testkit')?.description).not.toContain('Quarkus #');
    expect(byKind('experience').some((fact) => fact.label.includes('Kestra'))).toBe(false);
  });

  it('normalizes skill aliases and casing without noise duplicates', () => {
    const skills = byKind('skill');
    const labels = skills.map((fact) => fact.label);
    expect(labels).toContain('Java');
    expect(labels).toContain('React.js');
    expect(labels).toContain('Tailwind CSS');
    expect(labels).toContain('Node.js');
    expect(labels.filter((label) => label === 'PostgreSQL')).toHaveLength(1);
    expect(labels.filter((label) => label === 'AWS EC2')).toHaveLength(1);
    expect(labels).not.toContain('AWS');
    expect(labels).not.toContain('ai');
    expect(labels).toContain('Exception Handling');
    expect(labels).not.toContain('Exception');
    expect(skills.find((fact) => fact.label === 'Java')?.category).toBe('Languages');
    expect(skills.find((fact) => fact.label === 'Docker')?.category).toContain('DevOps');
  });

  it('contains no mojibake or PDF glyph artifacts in retained labels/descriptions', () => {
    const artifacts = /ÔÇö|ÔÇô|ÔÇó|┬º|�/;
    for (const fact of facts) {
      expect(fact.label).not.toMatch(artifacts);
      expect(fact.description ?? '').not.toMatch(artifacts);
    }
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
