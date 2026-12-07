export const SKILL_TOKENS = [
  'typescript',
  'javascript',
  'react',
  'node.js',
  'nodejs',
  'express',
  'postgresql',
  'postgres',
  'prisma',
  'tailwind',
  'python',
  'java',
  'sql',
  'docker',
  'aws',
  'git',
  'figma',
  'machine learning',
  'ai',
];

const EDUCATION_TOKENS = ['b.tech', 'be ', 'bachelor', 'm.tech', 'm.sc', 'b.sc', 'master', 'phd', 'mba', 'degree', 'university', 'college', 'institute', 'iit', 'iim', 'bits'];

const EXPERIENCE_TOKENS = ['intern', 'engineer', 'developer', 'software', 'sde', 'manager', 'founder', 'ceo', 'cto', 'scientist', 'analyst'];

const PHONE_LIKE = /\+?\d(?:[\s-]?\d){9,}/g;

export function cleanFactLabel(label: string): string {
  return label
    .replace(/https?:\/\/\S+/gi, ' ')
    .replace(/\S+@\S+\.\S+/g, ' ')
    .replace(PHONE_LIKE, (match) => (match.replace(/\D/g, '').length >= 10 ? ' ' : match))
    .replace(/\s+/g, ' ')
    .replace(/^[\s•·\-–—*,;|]+/, '')
    .replace(/[\s*,;|]+$/, '')
    .trim();
}

export interface ExtractedFact {
  kind: 'education' | 'experience' | 'skill' | 'interest';
  label: string;
  confidence: number;
}

function pushUnique(target: ExtractedFact[], fact: ExtractedFact): void {
  const key = `${fact.kind}:${fact.label.toLowerCase()}`;
  if (!target.some((item) => `${item.kind}:${item.label.toLowerCase()}` === key)) target.push(fact);
}

export function extractFactsFromText(text: string): ExtractedFact[] {
  const facts: ExtractedFact[] = [];
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 2 && line.length < 300);

  for (const line of lines) {
    const lower = line.toLowerCase();
    const cleaned = cleanFactLabel(line).slice(0, 200);
    if (cleaned.length < 3) continue;
    if (EDUCATION_TOKENS.some((token) => lower.includes(token))) {
      pushUnique(facts, { kind: 'education', label: cleaned, confidence: 0.6 });
    }
    if (EXPERIENCE_TOKENS.some((token) => lower.includes(token))) {
      pushUnique(facts, { kind: 'experience', label: cleaned, confidence: 0.6 });
    }
  }

  for (const token of SKILL_TOKENS) {
    if (text.toLowerCase().includes(token)) {
      pushUnique(facts, { kind: 'skill', label: token, confidence: 0.8 });
    }
  }

  const interestMatch = text.match(/interests?:?\s*([^\n]+)/i);
  if (interestMatch?.[1]) {
    for (const part of interestMatch[1].split(/[,;|]/)) {
      const label = cleanFactLabel(part);
      if (label.length > 1 && label.length < 100) {
        pushUnique(facts, { kind: 'interest', label, confidence: 0.5 });
      }
    }
  }

  return facts.filter((fact) => {
    if (fact.label.includes('@')) return false;
    for (const run of fact.label.matchAll(/\+?\d(?:[\s-]?\d){9,}/g)) {
      if (run[0].replace(/\D/g, '').length >= 10) return false;
    }
    return true;
  });
}

export async function extractPdfText(data: Uint8Array): Promise<string> {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const document = await pdfjs.getDocument({
    data,
    useSystemFonts: true,
    disableFontFace: true,
  }).promise;

  const chunks: string[] = [];
  for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
    const page = await document.getPage(pageNumber);
    const content = await page.getTextContent();
    const lines: string[] = [];
    let current = '';
    for (const item of content.items) {
      if (!('str' in item)) continue;
      current += item.str;
      if (item.hasEOL) {
        lines.push(current.trim().replace(/\s+/g, ' '));
        current = '';
      } else {
        current += ' ';
      }
    }
    if (current.trim().length > 0) lines.push(current.trim().replace(/\s+/g, ' '));
    chunks.push(lines.filter((line) => line.length > 0).join('\n'));
  }
  await (document as { destroy?: () => Promise<void> }).destroy?.();
  return chunks.join('\n');
}
