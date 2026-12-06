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

export type FactKindName = 'education' | 'experience' | 'skill' | 'interest' | 'project' | 'certification' | 'opensource';

export interface ExtractedFact {
  kind: FactKindName;
  label: string;
  confidence: number;
  organization?: string;
  category?: string;
  employmentType?: string;
  description?: string;
  grade?: string;
  location?: string;
  url?: string;
  startLabel?: string;
  endLabel?: string;
  technologies?: string[];
}

type Section =
  | 'education'
  | 'experience'
  | 'projects'
  | 'skills'
  | 'certifications'
  | 'interests'
  | 'opensource'
  | 'summary'
  | 'other';

const SECTION_HEADINGS: Record<string, Section> = {
  education: 'education',
  'academic background': 'education',
  academics: 'education',
  qualifications: 'education',
  'educational background': 'education',
  experience: 'experience',
  'work experience': 'experience',
  'professional experience': 'experience',
  'work history': 'experience',
  employment: 'experience',
  'career history': 'experience',
  projects: 'projects',
  project: 'projects',
  'personal projects': 'projects',
  'key projects': 'projects',
  'side projects': 'projects',
  skills: 'skills',
  'technical skills': 'skills',
  'core skills': 'skills',
  technologies: 'skills',
  'technical expertise': 'skills',
  'skill set': 'skills',
  certifications: 'certifications',
  certificate: 'certifications',
  certification: 'certifications',
  'licenses and certifications': 'certifications',
  'courses and certifications': 'certifications',
  interests: 'interests',
  interest: 'interests',
  'hobbies and interests': 'interests',
  'interests and hobbies': 'interests',
  'open source': 'opensource',
  'open-source': 'opensource',
  'open source contributions': 'opensource',
  'open-source contributions': 'opensource',
  'open source projects': 'opensource',
  contributions: 'opensource',
  github: 'opensource',
  summary: 'summary',
  profile: 'summary',
  'professional summary': 'summary',
  about: 'summary',
  objective: 'summary',
  headline: 'summary',
};

const SKILL_ALIASES: Record<string, string> = { postgres: 'postgresql', nodejs: 'node.js' };
const KNOWN_SKILLS = new Set(SKILL_TOKENS);

function canonicalSkillKey(label: string): string {
  const lower = label.trim().toLowerCase();
  return SKILL_ALIASES[lower] ?? lower;
}

function skillDisplayLabel(segment: string): string {
  const trimmed = segment.trim();
  const lower = trimmed.toLowerCase();
  if (KNOWN_SKILLS.has(lower)) return SKILL_ALIASES[lower] ?? lower;
  return trimmed;
}

const SKILL_TOKEN_REGEXES = SKILL_TOKENS.map((token) => new RegExp(`(^|[^a-z0-9])${token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^a-z0-9]|$)`));

function skillTokensIn(lowerText: string): string[] {
  const found: string[] = [];
  for (let i = 0; i < SKILL_TOKENS.length; i += 1) {
    if (SKILL_TOKEN_REGEXES[i].test(lowerText)) found.push(SKILL_ALIASES[SKILL_TOKENS[i]] ?? SKILL_TOKENS[i]);
  }
  return [...new Set(found)];
}

function pushUnique(target: ExtractedFact[], fact: ExtractedFact): boolean {
  const key = `${fact.kind}:${canonicalSkillKey(fact.label)}`;
  if (target.some((item) => `${item.kind}:${canonicalSkillKey(item.label)}` === key)) return false;
  target.push(fact);
  return true;
}

function extractUrls(line: string): string[] {
  return [...line.matchAll(/https?:\/\/[^\s)]+/gi)].map((match) => match[0].replace(/[.,;]+$/, ''));
}

const MONTH_PATTERN = '(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)';

function parseDateLabels(line: string): string[] {
  const monthYear = [...line.matchAll(new RegExp(`${MONTH_PATTERN}\\s*(?:19|20)\\d{2}`, 'gi'))].map((match) => match[0]);
  if (monthYear.length > 0) return [...new Set(monthYear)];
  const years = [...line.matchAll(/\b(?:19|20)\d{2}\b/g)].map((match) => match[0]);
  return [...new Set(years)];
}

function splitSegments(line: string): string[] {
  return line
    .split(/\s*[|·]\s*|\s+-\s+/)
    .map((segment) => cleanFactLabel(segment))
    .filter((segment) => segment.length > 0);
}

function isDateOnlySegment(segment: string): boolean {
  return /\d{4}/.test(segment) && /^[\d\s\-–—/a-zA-Z]+$/.test(segment) && segment.replace(/[^a-zA-Z]/g, '').length <= 12 && !/[a-z]{4,}/i.test(segment.replace(new RegExp(MONTH_PATTERN, 'i'), ''));
}

function isLocationSegment(segment: string): boolean {
  if (/^(present|current|now)$/i.test(segment)) return false;
  if (/^(remote|hybrid|on-?site)$/i.test(segment)) return true;
  if (segment.split(/\s+/).length > 4) return false;
  if (skillTokensIn(segment.toLowerCase()).length > 0) return false;
  return /^[A-Z][A-Za-z.]+(?:\s+[A-Z][A-Za-z.]+)*(?:,\s*[A-Z][A-Za-z. ]+)?$/.test(segment);
}

function headingSection(cleaned: string): Section | undefined {
  const key = cleaned
    .toLowerCase()
    .replace(/[:#]+$/, '')
    .trim()
    .replace(/[^a-z\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return SECTION_HEADINGS[key];
}

function parseEducation(line: string, confidence: number): ExtractedFact | null {
  const dates = parseDateLabels(line);
  const gradeMatch = line.match(/(?:CGPA|GPA|Grade)\s*:?\s*([0-9.]+(?:\s*\/\s*[0-9.]+)?)/i);
  const segments = splitSegments(line).filter((segment) => !isDateOnlySegment(segment));
  if (segments.length === 0) return null;
  let degreeIndex = segments.findIndex((segment) => EDUCATION_TOKENS.some((token) => segment.toLowerCase().includes(token)));
  if (degreeIndex < 0) degreeIndex = 0;
  let organizationIndex = segments.findIndex(
    (segment, index) => index !== degreeIndex && /(university|college|institute|school|iit|iim|bits|academy)/i.test(segment),
  );
  if (organizationIndex < 0) {
    organizationIndex = segments.findIndex(
      (segment, index) => index !== degreeIndex && segment.length <= 80 && skillTokensIn(segment.toLowerCase()).length === 0 && !/(cgpa|gpa|grade)/i.test(segment),
    );
  }
  const degree = segments[degreeIndex].slice(0, 200);
  const organization = organizationIndex >= 0 ? segments[organizationIndex].slice(0, 160) : undefined;
  const label = organization && !degree.toLowerCase().includes(organization.toLowerCase()) ? `${degree}, ${organization}` : degree;
  const descriptionSegments = segments.filter(
    (segment, index) => index !== degreeIndex && index !== organizationIndex && !/(cgpa|gpa|grade)/i.test(segment),
  );
  return {
    kind: 'education',
    label: label.slice(0, 200),
    confidence,
    organization,
    grade: gradeMatch?.[1],
    startLabel: dates[0],
    endLabel: dates[1],
    url: extractUrls(line)[0],
    description: descriptionSegments.length > 0 ? descriptionSegments.join(' · ').slice(0, 2000) : undefined,
  };
}

function parseExperience(line: string, confidence: number): ExtractedFact | null {
  const dates = parseDateLabels(line);
  const segments = splitSegments(line);
  if (segments.length === 0) return null;
  const atMatch = segments[0].match(/^(.+?)\s+at\s+(.+)$/i);
  const title = (atMatch ? atMatch[1] : segments[0]).slice(0, 200);
  let organization = atMatch ? atMatch[2].slice(0, 160) : undefined;
  if (!organization) {
    const orgIndex = segments.findIndex(
      (segment, index) =>
        index > 0 &&
        /(technologies|solutions|software|systems|services|labs|studio|agency|pvt|ltd|inc|llc|corp|company|group|consulting)/i.test(segment),
    );
    if (orgIndex >= 0) organization = segments[orgIndex].slice(0, 160);
  }
  const locationIndex = segments.findIndex((segment, index) => index > 0 && segment !== organization && isLocationSegment(segment));
  const location = locationIndex >= 0 ? segments[locationIndex].slice(0, 120) : undefined;
  if (!organization) {
    const candidate = segments.findIndex(
      (segment, index) => index > 0 && index !== locationIndex && !isDateOnlySegment(segment) && skillTokensIn(segment.toLowerCase()).length === 0,
    );
    if (candidate >= 0 && segments[candidate].split(/\s+/).length <= 6) organization = segments[candidate].slice(0, 160);
  }
  const lower = line.toLowerCase();
  const employmentType = /full[- ]time/.test(lower)
    ? 'Full-time'
    : /part[- ]time/.test(lower)
      ? 'Part-time'
      : /\bintern(ship)?\b/.test(lower)
        ? 'Internship'
        : /\bcontract(or)?\b/.test(lower)
          ? 'Contract'
          : /\bfreelance/.test(lower)
            ? 'Freelance'
            : undefined;
  const technologies: string[] = [];
  const descriptionSegments: string[] = [];
  segments.forEach((segment, index) => {
    if (index === 0 || segment === organization || segment === location || isDateOnlySegment(segment)) return;
    const tokens = skillTokensIn(segment.toLowerCase());
    if (tokens.length >= 2) technologies.push(...tokens);
    else descriptionSegments.push(segment);
  });
  const label = organization && !title.toLowerCase().includes(organization.toLowerCase()) ? `${title} at ${organization}` : title;
  return {
    kind: 'experience',
    label: label.slice(0, 200),
    confidence,
    organization,
    employmentType,
    location,
    startLabel: dates[0],
    endLabel: dates[1],
    url: extractUrls(line)[0],
    technologies: technologies.length > 0 ? [...new Set(technologies)] : undefined,
    description: descriptionSegments.length > 0 ? descriptionSegments.join(' · ').slice(0, 2000) : undefined,
  };
}

function parseProject(line: string, confidence: number): ExtractedFact | null {
  const urls = extractUrls(line);
  const segments = splitSegments(line);
  if (segments.length === 0) return null;
  const name = segments[0].replace(/\s+project\s*$/i, '').slice(0, 200);
  if (name.length < 2) return null;
  const technologies: string[] = [];
  const descriptionSegments: string[] = [];
  for (const segment of segments.slice(1)) {
    const techPrefix = segment.match(/^(?:tech stack|technologies|technology|built with|stack)\s*:\s*(.+)$/i);
    const listText = techPrefix ? techPrefix[1] : segment;
    const tokens = skillTokensIn(listText.toLowerCase());
    if (techPrefix || (tokens.length >= 2 && listText.split(/[,]/).length >= 2)) {
      for (const part of listText.split(/[,;|]/)) {
        const cleaned = cleanFactLabel(part);
        if (cleaned.length >= 1 && cleaned.length <= 60) technologies.push(skillDisplayLabel(cleaned));
      }
    } else if (!isDateOnlySegment(segment)) {
      descriptionSegments.push(segment);
    }
  }
  if (technologies.length === 0) technologies.push(...skillTokensIn(line.toLowerCase()));
  return {
    kind: 'project',
    label: name,
    confidence,
    url: urls.find((url) => /github\.com/i.test(url)) ?? urls[0],
    technologies: [...new Set(technologies)].slice(0, 30),
    description: descriptionSegments.length > 0 ? descriptionSegments.join(' · ').slice(0, 2000) : undefined,
  };
}

function parseCertification(line: string, confidence: number): ExtractedFact | null {
  const dates = parseDateLabels(line);
  const segments = splitSegments(line);
  if (segments.length === 0) return null;
  const byMatch = segments[0].match(/^(.+?)\s+(?:by|from|issued by)\s+(.+)$/i);
  const name = (byMatch ? byMatch[1] : segments[0]).slice(0, 200);
  let organization = byMatch ? byMatch[2].slice(0, 160) : undefined;
  if (!organization) {
    const orgSegment = segments.find((segment, index) => index > 0 && !isDateOnlySegment(segment));
    if (orgSegment) organization = orgSegment.slice(0, 160);
  }
  const descriptionSegments = segments.filter(
    (segment) => segment !== name && segment !== organization && !isDateOnlySegment(segment),
  );
  return {
    kind: 'certification',
    label: name,
    confidence,
    organization,
    startLabel: dates[0],
    url: extractUrls(line)[0],
    description: descriptionSegments.length > 0 ? descriptionSegments.join(' · ').slice(0, 2000) : undefined,
  };
}

function parseOpensource(line: string, confidence: number): ExtractedFact | null {
  const urls = extractUrls(line);
  const segments = splitSegments(line);
  if (segments.length === 0 && urls.length === 0) return null;
  const url = urls.find((item) => /github\.com/i.test(item)) ?? urls[0];
  const github = url?.match(/github\.com\/([^/\s]+)\/([^/\s]+)/i);
  const organization = github ? github[1] : segments[0]?.slice(0, 160);
  const label = github ? `${github[1]}/${github[2].replace(/\.git$/, '')}` : (segments[0] ?? 'Open-source contribution').slice(0, 200);
  const roleMatch = line.match(/\bas an?\s+([^,|]+)/i) ?? line.match(/\b(?:role|maintainer|contributor)\s*[:-]\s*([^,|]+)/i);
  const descriptionSegments = segments.filter(
    (segment) => segment !== label && segment !== organization && !segment.includes('github.com'),
  );
  return {
    kind: 'opensource',
    label: label.slice(0, 200),
    confidence,
    organization,
    category: roleMatch?.[1]?.trim().slice(0, 80),
    url,
    description: descriptionSegments.length > 0 ? descriptionSegments.join(' · ').slice(0, 2000) : undefined,
  };
}

function parseFallback(line: string): ExtractedFact | null {
  const lower = line.toLowerCase();
  const hasGithub = /github\.com\//i.test(line);
  if (hasGithub || (/\bprojects?\b/i.test(line) && skillTokensIn(lower).length > 0)) {
    return parseProject(line, hasGithub ? 0.75 : 0.55);
  }
  if (/\bcertif/i.test(line)) return parseCertification(line, 0.65);
  if (/open[- ]source/i.test(line) || (/contribut/i.test(line) && hasGithub)) return parseOpensource(line, 0.6);
  if (EDUCATION_TOKENS.some((token) => lower.includes(token))) return parseEducation(line, 0.6);
  if (EXPERIENCE_TOKENS.some((token) => lower.includes(token))) {
    // A bare name/title line ("Jane Developer") carries no employer or
    // detail information; do not fabricate an experience record from it.
    if (line.split(/\s+/).length < 3 && parseDateLabels(line).length === 0 && !/\s+at\s+/i.test(line)) return null;
    const structured = parseDateLabels(line).length > 0 || /\s+at\s+/i.test(line) || line.length <= 120;
    if (!structured) {
      // Generic headline/profile sentence with a role word but no company or
      // dates: keep it proposed at low confidence for human review instead
      // of presenting it as a confident experience record.
      return { kind: 'experience', label: cleanFactLabel(line).slice(0, 200), confidence: 0.35 };
    }
    return parseExperience(line, 0.65);
  }
  return null;
}

function appendDescription(fact: ExtractedFact, bullet: string): void {
  const addition = bullet.slice(0, 500);
  fact.description = fact.description ? `${fact.description} • ${addition}`.slice(0, 2000) : addition;
}

export function extractFactsFromText(text: string): ExtractedFact[] {
  const facts: ExtractedFact[] = [];
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 2 && line.length < 400);

  let section: Section = 'other';
  let skillCategory: string | undefined;
  let current: ExtractedFact | null = null;

  const pushSkills = (content: string): void => {
    let rest = content;
    const categoryMatch = rest.match(/^([A-Za-z][\w &/+.-]{1,29}):\s+(.+)$/);
    if (categoryMatch && !KNOWN_SKILLS.has(categoryMatch[1].trim().toLowerCase())) {
      skillCategory = categoryMatch[1].trim();
      rest = categoryMatch[2];
    }
    for (const part of rest.split(/[,;|•·]/)) {
      const cleaned = cleanFactLabel(part);
      if (cleaned.length < 1 || cleaned.length > 60 || cleaned.split(/\s+/).length > 5) continue;
      pushUnique(facts, { kind: 'skill', label: skillDisplayLabel(cleaned), confidence: 0.8, category: skillCategory });
    }
  };

  const pushInterests = (content: string, confidence: number): void => {
    for (const part of content.split(/[,;|•·]/)) {
      const label = cleanFactLabel(part);
      if (label.length > 1 && label.length < 100) pushUnique(facts, { kind: 'interest', label, confidence });
    }
  };

  const dispatch = (content: string): void => {
    const cleaned = cleanFactLabel(content);
    if (cleaned.length < 3) return;
    // Parsers receive the raw line: they clean each segment themselves and
    // need the original URLs/dates that cleanFactLabel would strip.
    const raw = content.trim();
    // A long sentence line under an experience/project entry is that
    // entry's description continuing, not a new entry.
    if (
      current &&
      (section === 'projects' || section === 'experience') &&
      cleaned.length > 100 &&
      /\.$/.test(cleaned) &&
      !cleaned.includes('|')
    ) {
      appendDescription(current, cleaned);
      return;
    }
    switch (section) {
      case 'summary':
        return;
      case 'education': {
        const fact = parseEducation(raw, 0.75);
        if (fact && pushUnique(facts, fact)) current = fact;
        return;
      }
      case 'experience': {
        const fact = parseExperience(raw, 0.75);
        if (fact && pushUnique(facts, fact)) current = fact;
        return;
      }
      case 'projects': {
        const fact = parseProject(raw, 0.8);
        if (fact && pushUnique(facts, fact)) current = fact;
        return;
      }
      case 'certifications': {
        const fact = parseCertification(raw, 0.8);
        if (fact && pushUnique(facts, fact)) current = fact;
        return;
      }
      case 'opensource': {
        const fact = parseOpensource(raw, 0.8);
        if (fact && pushUnique(facts, fact)) current = fact;
        return;
      }
      case 'skills':
        pushSkills(cleaned);
        current = null;
        return;
      case 'interests':
        pushInterests(cleaned, 0.7);
        current = null;
        return;
      default: {
        const fact = parseFallback(raw);
        if (fact && pushUnique(facts, fact)) current = fact;
      }
    }
  };

  for (const rawLine of lines) {
    const cleanedLine = cleanFactLabel(rawLine);
    if (cleanedLine.length < 3) continue;

    if (cleanedLine.length <= 60) {
      const heading = headingSection(cleanedLine);
      if (heading) {
        section = heading;
        skillCategory = undefined;
        current = null;
        continue;
      }
    }

    let content = rawLine.trim();
    const inline = content.match(/^([A-Za-z][A-Za-z &/-]{1,34}):\s+(.+)$/);
    if (inline) {
      const inlineSection = headingSection(inline[1]);
      if (inlineSection) {
        section = inlineSection;
        skillCategory = undefined;
        current = null;
        content = inline[2];
      }
    }

    const isBullet = /^[•·\-–—*]/.test(rawLine);
    if (isBullet && current && section !== 'summary') {
      appendDescription(current, cleanedLine);
      continue;
    }

    dispatch(content);
  }

  // Whole-text skills scan (pre-existing behaviour), with alias-aware
  // dedupe so e.g. PostgreSQL/postgres and Node.js/nodejs collapse to one.
  const textLower = text.toLowerCase();
  for (const token of SKILL_TOKENS) {
    const preferred = SKILL_ALIASES[token] ?? token;
    if (facts.some((fact) => fact.kind === 'skill' && canonicalSkillKey(fact.label) === canonicalSkillKey(preferred))) continue;
    if (textLower.includes(token)) {
      pushUnique(facts, { kind: 'skill', label: preferred, confidence: 0.8 });
    }
  }

  // Inline interests line fallback (pre-existing behaviour) for CVs without
  // an Interests heading/section structure.
  const interestMatch = text.match(/interests?:?\s*([^\n]+)/i);
  if (interestMatch?.[1]) {
    for (const part of interestMatch[1].split(/[,;|]/)) {
      const label = cleanFactLabel(part);
      if (label.length > 1 && label.length < 100) pushUnique(facts, { kind: 'interest', label, confidence: 0.5 });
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
