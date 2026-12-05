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

const EDUCATION_TOKENS = ['b.tech', 'be ', 'bachelor', 'm.tech', 'master', 'phd', 'university', 'college', 'iit', 'iim', 'bits'];

const EXPERIENCE_TOKENS = ['intern', 'engineer', 'developer', 'manager', 'founder', 'ceo', 'cto', 'scientist', 'analyst'];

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
    if (EDUCATION_TOKENS.some((token) => lower.includes(token))) {
      pushUnique(facts, { kind: 'education', label: line.slice(0, 200), confidence: 0.6 });
    }
    if (EXPERIENCE_TOKENS.some((token) => lower.includes(token))) {
      pushUnique(facts, { kind: 'experience', label: line.slice(0, 200), confidence: 0.6 });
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
      const label = part.trim();
      if (label.length > 1 && label.length < 100) {
        pushUnique(facts, { kind: 'interest', label, confidence: 0.5 });
      }
    }
  }

  return facts.filter((fact) => !/[\w.+-]+@[\w-]+\.[\w.]+/.test(fact.label));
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
    chunks.push(
      content.items
        .map((item) => ('str' in item ? item.str : ''))
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim(),
    );
  }
  await (document as { destroy?: () => Promise<void> }).destroy?.();
  return chunks.join('\n');
}
