import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';

const require = createRequire(import.meta.url);
const data = require('../prisma/seed-data.json') as {
  startups: { name: string; founders: { name: string }[] }[];
  emailCandidates: {
    founderName: string;
    startupName: string;
    email: string;
    status: string;
    confidence: number;
    source: { url: string; type: string };
  }[];
};

describe('committed seed dataset', () => {
  it('contains 15 startups and 26 founders with provenance sources', () => {
    expect(data.startups).toHaveLength(15);
    expect(data.startups.flatMap((startup) => startup.founders)).toHaveLength(26);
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
