import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';

const require = createRequire(import.meta.url);
interface SeedSourceData {
  url: string;
  type: string;
  title: string;
  capturedAt: string;
  snippet?: string;
}

const data = require('../prisma/seed-data.json') as {
  startups: {
    name: string;
    source: SeedSourceData;
    founders: { name: string; role: string; bio?: string; source: SeedSourceData }[];
  }[];
  emailCandidates: {
    founderName: string;
    startupName: string;
    email: string;
    status: string;
    confidence: number;
    source: SeedSourceData;
  }[];
};

function surnameOf(name: string): string {
  return name.split(' ').slice(-1)[0] ?? name;
}

function allSources(): { origin: string; source: SeedSourceData }[] {
  return [
    ...data.startups.flatMap((startup) => [
      { origin: `startup:${startup.name}`, source: startup.source },
      ...startup.founders.map((founder) => ({
        origin: `founder:${founder.name}`,
        source: founder.source,
      })),
    ]),
    ...data.emailCandidates.map((candidate) => ({
      origin: `email:${candidate.founderName}`,
      source: candidate.source,
    })),
  ];
}

describe('committed seed dataset', () => {
  it('contains 15 startups and 26 founders with provenance sources', () => {
    expect(data.startups).toHaveLength(15);
    expect(data.startups.flatMap((startup) => startup.founders)).toHaveLength(26);
  });

  // Regression: EvidenceSource rows are keyed by URL in the seed loader, so
  // divergent excerpts for one URL silently overwrite each other (last write
  // wins) and founders end up displaying a co-founder's evidence snippet.
  it('uses exactly one snippet per source URL across startups, founders and email candidates', () => {
    const snippetByUrl = new Map<string, string>();
    for (const { origin, source } of allSources()) {
      const seen = snippetByUrl.get(source.url);
      if (seen !== undefined) {
        expect(seen, `${origin} conflicts with an earlier excerpt for ${source.url}`).toBe(source.snippet);
      } else {
        snippetByUrl.set(source.url, source.snippet ?? '');
      }
    }
    // One canonical page per startup (15) plus the Qubera author page = 16.
    expect(snippetByUrl.size).toBe(16);
  });

  it('names every founder in the evidence snippet linked to their profile', () => {
    for (const startup of data.startups) {
      for (const founder of startup.founders) {
        expect(
          founder.source.snippet ?? '',
          `${founder.name} (${startup.name}) evidence must name them`,
        ).toContain(surnameOf(founder.name));
      }
    }
  });

  it('names every founder in the startup-level evidence snippet', () => {
    for (const startup of data.startups) {
      for (const founder of startup.founders) {
        expect(
          startup.source.snippet ?? '',
          `${startup.name} startup evidence must name ${founder.name}`,
        ).toContain(surnameOf(founder.name));
      }
    }
  });

  it('keeps Sumesh R Nair evidence about Sumesh R Nair (reported misattribution)', () => {
    const boardInfinity = data.startups.find((startup) => startup.name === 'Board Infinity');
    const sumesh = boardInfinity?.founders.find((founder) => founder.name === 'Sumesh R Nair');
    expect(sumesh).toBeDefined();
    expect(sumesh?.source.snippet).toContain('Sumesh R Nair');
    expect(sumesh?.source.snippet).toContain('Chief Executive Officer');
    expect(sumesh?.source.snippet).not.toMatch(/^Abhay Gupta —/);
  });

  it('stores only the two Qubera source-confirmed founder addresses', () => {
    expect(data.emailCandidates).toHaveLength(2);
    expect(data.emailCandidates.map((candidate) => candidate.email).sort()).toEqual([
      'abhay@qubera.club',
      'siddharth@qubera.club',
    ]);
    for (const candidate of data.emailCandidates) {
      expect(candidate.status).toBe('source_confirmed');
      expect(candidate.startupName).toBe('Qubera');
      expect(candidate.source.url).toMatch(/^https:\/\/qubera\.club\//);
      const startup = data.startups.find((item) => item.name === candidate.startupName);
      expect(startup?.founders.some((founder) => founder.name === candidate.founderName)).toBe(true);
    }
  });
});
