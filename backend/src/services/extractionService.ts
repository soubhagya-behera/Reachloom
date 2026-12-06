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

function repairMojibake(value: string): string {
  const repaired = value
    .replace(/ÔÇö/g, '—')
    .replace(/ÔÇô/g, '–')
    .replace(/ÔÇó/g, '•')
    .replace(/┬º/g, '§')
    .replace(/Â·/g, '·');
  return [...repaired]
    .filter((char) => {
      const code = char.codePointAt(0) ?? 0;
      return !(code < 0x20 || code === 0x7f || (code >= 0xe000 && code <= 0xf8ff) || code === 0xfffd || char === '§');
    })
    .join('');
}

export function cleanFactLabel(label: string): string {
  return repairMojibake(label)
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

const SKILL_ALIASES: Record<string, string> = {
  postgres: 'postgresql',
  nodejs: 'node.js',
  react: 'react.js',
  tailwind: 'tailwind css',
};
const SKILL_PREFERRED_LABELS: Record<string, string> = {
  typescript: 'TypeScript',
  javascript: 'JavaScript',
  react: 'React.js',
  'react.js': 'React.js',
  'node.js': 'Node.js',
  nodejs: 'Node.js',
  express: 'Express',
  postgresql: 'PostgreSQL',
  postgres: 'PostgreSQL',
  prisma: 'Prisma',
  tailwind: 'Tailwind CSS',
  'tailwind css': 'Tailwind CSS',
  python: 'Python',
  java: 'Java',
  sql: 'SQL',
  docker: 'Docker',
  aws: 'AWS',
  git: 'Git',
  figma: 'Figma',
  'machine learning': 'Machine Learning',
  ai: 'AI',
};
const KNOWN_SKILLS = new Set(SKILL_TOKENS);

function canonicalSkillKey(label: string): string {
  const lower = label.trim().toLowerCase();
  return SKILL_ALIASES[lower] ?? lower;
}

function skillDisplayLabel(segment: string): string {
  const trimmed = segment.trim();
  const lower = trimmed.toLowerCase();
  const key = SKILL_ALIASES[lower] ?? lower;
  if (KNOWN_SKILLS.has(lower) || key in SKILL_PREFERRED_LABELS) return SKILL_PREFERRED_LABELS[key] ?? trimmed;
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
  const monthYear = [...line.matchAll(new RegExp(`${MONTH_PATTERN}\\.?\\s*(?:19|20)\\d{2}`, 'gi'))].map((match) => match[0]);
  if (monthYear.length > 0) return [...new Set(monthYear)];
  const years = [...line.matchAll(/\b(?:19|20)\d{2}\b/g)].map((match) => match[0]);
  return [...new Set(years)];
}

function splitSegments(line: string): string[] {
  return repairMojibake(line)
    .split(/\s*[|·]\s*|\s+-\s+|\s+—\s+|\s+–\s+/)
    .map((segment, index) => {
      const cleaned = cleanFactLabel(segment.replace(/§\s*(?:code|live demo|demo|link)\b\s*/i, ' '));
      // PDF link markers ("Code", "Live Demo") trail project titles; drop
      // the marker words from non-initial segments so descriptions stay clean.
      let out = cleaned;
      if (index > 0) {
        let prev = '';
        while (out !== prev) {
          prev = out;
          out = out.replace(/^(?:code|live demo|demo|link)\b\s*/i, '').trim();
        }
      }
      return out;
    })
    .filter((segment) => segment.length > 0);
}

function cleanOrganization(value: string): string {
  return value
    .replace(new RegExp(`${MONTH_PATTERN}\\.?\\s*(?:19|20)\\d{2}`, 'gi'), '')
    .replace(/\b(?:19|20)\d{2}\b/g, '')
    .replace(/[\s\-–—]+$/, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function isDateOnlySegment(segment: string): boolean {
  return /\d{4}/.test(segment) && /^[\d\s\-–—/.a-zA-Z]+$/.test(segment) && segment.replace(/[^a-zA-Z]/g, '').length <= 12 && !/[a-z]{4,}/i.test(segment.replace(new RegExp(MONTH_PATTERN, 'i'), ''));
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
  if (key.includes('open') && key.includes('source')) return 'opensource';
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
  let orgIndex = atMatch ? 0 : -1;
  let organization = atMatch ? cleanOrganization(atMatch[2]).slice(0, 160) : undefined;
  if (!organization) {
    orgIndex = segments.findIndex(
      (segment, index) =>
        index > 0 &&
        /(technologies|solutions|software|systems|services|labs|studio|agency|pvt|ltd|inc|llc|corp|company|group|consulting)/i.test(segment),
    );
    if (orgIndex >= 0) organization = cleanOrganization(segments[orgIndex]).slice(0, 160);
  }
  const locationIndex = segments.findIndex((segment, index) => index > 0 && index !== orgIndex && isLocationSegment(segment));
  const location = locationIndex >= 0 ? segments[locationIndex].slice(0, 120) : undefined;
  if (!organization) {
    const candidate = segments.findIndex(
      (segment, index) => index > 0 && index !== locationIndex && !isDateOnlySegment(segment) && skillTokensIn(segment.toLowerCase()).length === 0,
    );
    if (candidate >= 0 && segments[candidate].split(/\s+/).length <= 6) {
      orgIndex = candidate;
      organization = cleanOrganization(segments[candidate]).slice(0, 160);
    }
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
    if (index === 0 || index === orgIndex || index === locationIndex || isDateOnlySegment(segment)) return;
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
  if (technologies.length === 0) technologies.push(...skillTokensIn(line.toLowerCase()).filter((token) => token !== 'ai'));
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
    // Generic headline/profile sentences must never become Experience.
    if (line.split(/\s+/).length >= 7 && parseDateLabels(line).length === 0 && !/\s+at\s+/i.test(line)) return null;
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

function appendDescription(fact: ExtractedFact, addition: string, joiner: 'bullet' | 'continuation' = 'bullet'): void {
  const clean = addition.trim().slice(0, 500);
  if (!clean) return;
  const existing = fact.description ?? '';
  if (!existing) {
    fact.description = clean;
    return;
  }
  const joined =
    joiner === 'continuation'
      ? existing.endsWith('-') && /^[a-z]/.test(clean)
        ? `${existing}${clean}`
        : `${existing} ${clean}`
      : `${existing} • ${clean}`;
  fact.description = joined.slice(0, 2000);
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
  let currentGroup: ExtractedFact[] = [];
  let lastSkillFact: ExtractedFact | null = null;
  let prevSkillEndedSep = true;

  const pushEntry = (fact: ExtractedFact): ExtractedFact | null => {
    if (pushUnique(facts, fact)) return fact;
    return facts.find((item) => item.kind === fact.kind && canonicalSkillKey(item.label) === canonicalSkillKey(fact.label)) ?? null;
  };

  // Open-source bullets often describe several organisations in one block.
  // Buffer the block, then attribute each clause to the organisation whose
  // name introduces it instead of copying the whole block onto every record.
  let ossBuffer: string[] = [];
  const flushOssBuffer = (): void => {
    if (ossBuffer.length === 0) return;
    const text = ossBuffer.join(' ');
    ossBuffer = [];
    if (currentGroup.length === 0) return;
    interface OssMention {
      entry: ExtractedFact;
      start: number;
    }
    const mentions: OssMention[] = [];
    const lowerText = text.toLowerCase();
    for (const entry of currentGroup) {
      const needle = (entry.organization || entry.label).split(/\s+/)[0]?.toLowerCase();
      if (!needle) continue;
      let idx = lowerText.indexOf(needle);
      while (idx >= 0) {
        mentions.push({ entry, start: idx });
        idx = lowerText.indexOf(needle, idx + needle.length);
      }
    }
    if (mentions.length === 0) {
      currentGroup.forEach((entry) => appendDescription(entry, text, 'bullet'));
      return;
    }
    mentions.sort((a, b) => a.start - b.start);
    const prefix = text.slice(0, mentions[0].start).trim();
    if (prefix && !/^(merged|submitted|made)\s+contributions?\s+to\s*$/i.test(prefix)) {
      appendDescription(mentions[0].entry, prefix, 'bullet');
    }
    mentions.forEach((mention, index) => {
      const end = index + 1 < mentions.length ? mentions[index + 1].start : text.length;
      const segment = text
        .slice(mention.start, end)
        .trim()
        .replace(/^(and|,)\s+/i, '')
        .replace(/\s+and\s*$/i, '')
        .replace(/[,;]\s*$/, '')
        .trim();
      if (segment) appendDescription(mention.entry, segment, 'bullet');
    });
  };

  const pushSkills = (content: string): void => {
    let rest = content;
    const categoryMatch = rest.match(/^([A-Za-z][\w\s,&/+.-]{1,40})\s*:\s+(.+)$/);
    if (
      categoryMatch &&
      categoryMatch[1].trim().split(/\s+/).length <= 6 &&
      !KNOWN_SKILLS.has(categoryMatch[1].trim().toLowerCase())
    ) {
      skillCategory = categoryMatch[1].trim();
      lastSkillFact = null;
      rest = categoryMatch[2];
    }
    const parts = rest.split(/[,;|•·]/);
    parts.forEach((part, index) => {
      const cleaned = cleanFactLabel(part);
      if (cleaned.length < 1 || cleaned.length > 60 || cleaned.split(/\s+/).length > 5) return;
      // Wrapped line continuation: previous skills line ended without a
      // separator and this line starts with a lone lowercase fragment
      // (e.g. "Exception" / "Handling, ...") — rejoin the phrase.
      if (
        index === 0 &&
        lastSkillFact &&
        !prevSkillEndedSep &&
        cleaned.split(/\s+/).length === 1 &&
        !KNOWN_SKILLS.has(cleaned.toLowerCase()) &&
        !(cleaned.toLowerCase() in SKILL_PREFERRED_LABELS) &&
        lastSkillFact.label.split(/\s+/).length === 1
      ) {
        lastSkillFact.label = skillDisplayLabel(`${lastSkillFact.label} ${cleaned}`);
        return;
      }
      const pushed = pushEntry({ kind: 'skill', label: skillDisplayLabel(cleaned), confidence: 0.8, category: skillCategory });
      if (pushed) lastSkillFact = pushed;
    });
    prevSkillEndedSep = /[,;|•·]\s*$/.test(content);
  };

  const pushInterests = (content: string, confidence: number): void => {
    for (const part of content.split(/[,;|•·]/)) {
      const label = cleanFactLabel(part);
      if (label.length > 1 && label.length < 100) pushUnique(facts, { kind: 'interest', label, confidence });
    }
  };

  const dispatch = (content: string, nextLine?: string): void => {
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
      appendDescription(current, cleaned, 'continuation');
      return;
    }
    const looksLikeExperienceStart = (line: string): boolean => {
      const segments = splitSegments(line);
      if (segments.length >= 3) return true;
      if (parseDateLabels(line).length > 0 && segments.length >= 2) return true;
      if (/\s+at\s+/i.test(segments[0] ?? '')) return true;
      const words = cleanFactLabel(line).split(/\s+/).filter(Boolean);
      return (
        words.length <= 8 &&
        EXPERIENCE_TOKENS.some((token) => line.toLowerCase().includes(token)) &&
        /^[A-Z]/.test(cleanFactLabel(line))
      );
    };

    const mergeExperienceContinuation = (entry: ExtractedFact, temp: ExtractedFact, cleanedLine: string): void => {
      if (isLocationSegment(cleanedLine)) {
        if (!entry.location) entry.location = cleanedLine.slice(0, 120);
        return;
      }
      if (!entry.organization && temp.organization) {
        entry.organization = temp.organization;
        if (!entry.label.toLowerCase().includes(temp.organization.toLowerCase())) {
          entry.label = `${entry.label} at ${temp.organization}`.slice(0, 200);
        }
      } else if (
        !entry.organization &&
        /(ltd|pvt|technologies|solutions|services|inc|llc|corp|labs|studio|agency|consulting)/i.test(temp.label) &&
        temp.label.split(/\s+/).length <= 6
      ) {
        entry.organization = temp.label.slice(0, 160);
        if (!entry.label.toLowerCase().includes(entry.organization.toLowerCase())) {
          entry.label = `${entry.label} at ${entry.organization}`.slice(0, 200);
        }
      }
      if (!entry.startLabel && temp.startLabel) entry.startLabel = temp.startLabel;
      if (!entry.endLabel && temp.endLabel) entry.endLabel = temp.endLabel;
      if (!entry.location && temp.location) entry.location = temp.location;
      if (!entry.employmentType && temp.employmentType) entry.employmentType = temp.employmentType;
      if (!entry.url && temp.url) entry.url = temp.url;
      if (temp.technologies?.length) {
        entry.technologies = [...new Set([...(entry.technologies ?? []), ...temp.technologies])];
      }
      if (temp.description) appendDescription(entry, temp.description, 'continuation');
      else if (!temp.organization && !temp.startLabel && !temp.location) appendDescription(entry, cleanedLine, 'continuation');
    };

    const looksLikeProjectStart = (line: string, nextLine?: string): boolean => {
      const segments = splitSegments(line);
      if (segments.length >= 3) return true;
      if (extractUrls(line).length > 0 && segments.length >= 1) return true;
      if (segments.length === 2 && segments[0].split(/\s+/).length <= 4) return true;
      if (segments.length === 1) {
        const cleanedLine = cleanFactLabel(line);
        const words = cleanedLine.split(/\s+/).filter(Boolean);
        if (words.length <= 6 && /^[A-Z]/.test(cleanedLine)) {
          // A bare title line starts a project only when the next line is
          // its technology stack or a bullet; otherwise it is a wrapped
          // continuation of the previous entry.
          if (nextLine) {
            const nextCleaned = cleanFactLabel(nextLine);
            const nextIsTech = skillTokensIn(nextCleaned.toLowerCase()).length >= 2;
            const nextIsBullet = /^[•·\-–—*]/.test(nextLine.trim());
            return nextIsTech || nextIsBullet;
          }
          return false;
        }
      }
      return false;
    };

    switch (section) {
      case 'summary':
        return;
      case 'education': {
        const temp = parseEducation(raw, 0.75);
        if (!temp) return;
        const degreeRe = /(bachelor|master|b\.tech|b\.e\.?|m\.tech|mca|m\.ca|phd|m\.sc|b\.sc|mba|bba|degree|diploma)/i;
        if (current && current.kind === 'education') {
          const currentHasDegree = degreeRe.test(current.label);
          const tempHasDegree = degreeRe.test(temp.label);
          if (tempHasDegree && currentHasDegree) {
            const pushed = pushEntry(temp);
            if (pushed) current = pushed;
            return;
          }
          if (tempHasDegree && !currentHasDegree) {
            const org = current.organization ?? current.label;
            current.organization = org.slice(0, 160);
            current.label = `${temp.label}${org && !temp.label.toLowerCase().includes(org.toLowerCase()) ? `, ${org}` : ''}`.slice(0, 200);
            if (!current.grade && temp.grade) current.grade = temp.grade;
            if (!current.startLabel && temp.startLabel) current.startLabel = temp.startLabel;
            if (!current.endLabel && temp.endLabel) current.endLabel = temp.endLabel;
            if (temp.description) appendDescription(current, temp.description, 'continuation');
            return;
          }
          const institutionLine = /(university|college|institute|school|management|academy|iit|iim|bits)/i.test(raw);
          if (institutionLine && !current.organization) {
            current.organization = cleanFactLabel(raw).slice(0, 160);
            if (!current.label.toLowerCase().includes(current.organization.toLowerCase())) {
              current.label = `${current.label}, ${current.organization}`.slice(0, 200);
            }
          } else if (!current.organization && temp.organization) {
            current.organization = temp.organization;
            if (!current.label.toLowerCase().includes(temp.organization.toLowerCase())) {
              current.label = `${current.label}, ${temp.organization}`.slice(0, 200);
            }
          }
          if (!current.grade && temp.grade) current.grade = temp.grade;
          if (!current.startLabel && temp.startLabel) current.startLabel = temp.startLabel;
          if (!current.endLabel && temp.endLabel) current.endLabel = temp.endLabel;
          if (temp.description) appendDescription(current, temp.description, 'continuation');
          return;
        }
        const pushed = pushEntry(temp);
        if (pushed) current = pushed;
        return;
      }
      case 'experience': {
        if (/open[- ]source/i.test(raw)) {
          section = 'opensource';
          current = null;
          currentGroup = [];
          return;
        }
        const temp = parseExperience(raw, 0.75);
        if (!temp) return;
        if (current && current.kind === 'experience') {
          const complete = Boolean(current.organization && (current.startLabel || current.description));
          if (looksLikeExperienceStart(raw) && complete) {
            const pushed = pushEntry(temp);
            if (pushed) current = pushed;
            return;
          }
          mergeExperienceContinuation(current, temp, cleaned);
          return;
        }
        const pushed = pushEntry(temp);
        if (pushed) current = pushed;
        return;
      }
      case 'projects': {
        if (/linkedin\.com/i.test(raw)) return;
        const urls = extractUrls(raw);
        if (current && current.kind === 'project') {
          const tokens = skillTokensIn(cleaned.toLowerCase());
          const isTechList = tokens.length >= 2 && cleaned.split(/\s+/).length <= 16;
          if (isTechList) {
            const merged = [...(current.technologies ?? [])];
            for (const part of cleaned.split(/[,;|]/)) {
              const label = skillDisplayLabel(cleanFactLabel(part));
              if (label && !merged.some((item) => canonicalSkillKey(item) === canonicalSkillKey(label))) merged.push(label);
            }
            current.technologies = merged;
            return;
          }
          if (urls.length > 0 && cleaned.length < 8) {
            if (!current.url) current.url = urls[0];
            else appendDescription(current, urls[0]);
            return;
          }
          const temp = parseProject(raw, 0.8);
          if (!temp) return;
          const complete = Boolean(current.url || current.technologies?.length || current.description);
          if (looksLikeProjectStart(raw, nextLine) && complete) {
            const pushed = pushEntry(temp);
            if (pushed) current = pushed;
            return;
          }
          if (!current.url && temp.url) current.url = temp.url;
          if (temp.technologies?.length) {
            const merged = [...(current.technologies ?? [])];
            for (const tech of temp.technologies) {
              if (!merged.some((item) => canonicalSkillKey(item) === canonicalSkillKey(tech))) merged.push(tech);
            }
            current.technologies = merged;
          }
          appendDescription(current, temp.description ?? cleaned, 'continuation');
          return;
        }
        const fact = parseProject(raw, 0.8);
        if (fact) {
          const pushed = pushEntry(fact);
          if (pushed) current = pushed;
        }
        return;
      }
      case 'certifications': {
        for (const part of raw.split(';').map((item) => item.trim()).filter(Boolean)) {
          const temp = parseCertification(part, 0.8);
          if (!temp) continue;
          const startHere =
            !current ||
            current.kind !== 'certification' ||
            /\bcertif/i.test(part) ||
            /\s+by\s+/i.test(part) ||
            Boolean(temp.organization && current.organization);
          if (!startHere && current && current.kind === 'certification') {
            if (!current.organization && temp.organization) current.organization = temp.organization;
            if (!current.startLabel && temp.startLabel) current.startLabel = temp.startLabel;
            if (!current.url && temp.url) current.url = temp.url;
            if (temp.description) appendDescription(current, temp.description, 'continuation');
            continue;
          }
          const pushed = pushEntry(temp);
          if (pushed) current = pushed;
        }
        return;
      }
      case 'opensource': {
        const urls = extractUrls(raw);
        const githubUrl = urls.find((item) => /github\.com/i.test(item));
        if (githubUrl) {
          flushOssBuffer();
          const fact = parseOpensource(raw, 0.8);
          if (fact) {
            const pushed = pushEntry(fact);
            if (pushed) {
              current = pushed;
              currentGroup = [pushed];
            }
          }
          return;
        }
        const orgParts = cleaned.split(',').map((item) => cleanFactLabel(item)).filter(Boolean);
        const looksLikeOrgList =
          orgParts.length > 1 &&
          !cleaned.endsWith('.') &&
          orgParts.every((part) => part.split(/\s+/).length <= 5 && /^[A-Z]/.test(part));
        if (looksLikeOrgList) {
          flushOssBuffer();
          const group: ExtractedFact[] = [];
          for (const part of orgParts) {
            const orgName = part.replace(/\s+(Remote|Hybrid|Onsite|On-site)$/i, '').trim();
            if (!orgName) continue;
            const pushed = pushEntry({ kind: 'opensource', label: orgName.slice(0, 200), confidence: 0.8, organization: orgName.slice(0, 160) });
            if (pushed) group.push(pushed);
          }
          if (group.length > 0) {
            currentGroup = group;
            current = group[group.length - 1];
          }
          return;
        }
        if (currentGroup.length > 0) {
          ossBuffer.push(cleaned);
          return;
        }
        const fact = parseOpensource(raw, 0.8);
        if (fact) {
          const pushed = pushEntry(fact);
          if (pushed) {
            current = pushed;
            currentGroup = [pushed];
          }
        }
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

  for (let lineIndex = 0; lineIndex < lines.length; lineIndex += 1) {
    const rawLine = lines[lineIndex];
    const repairedLine = repairMojibake(rawLine);
    const cleanedLine = cleanFactLabel(repairedLine);
    if (cleanedLine.length < 3) continue;

    if (/linkedin\.com/i.test(repairedLine) && section === 'other') continue;

    if (cleanedLine.length <= 60) {
      const heading = headingSection(cleanedLine);
      if (heading) {
        flushOssBuffer();
        section = heading;
        skillCategory = undefined;
        current = null;
        currentGroup = [];
        lastSkillFact = null;
        prevSkillEndedSep = true;
        continue;
      }
    }

    let content = repairedLine.trim();
    const inline = content.match(/^([A-Za-z][A-Za-z &/-]{1,34}):\s+(.+)$/);
    if (inline) {
      const inlineSection = headingSection(inline[1]);
      if (inlineSection) {
        flushOssBuffer();
        section = inlineSection;
        skillCategory = undefined;
        current = null;
        currentGroup = [];
        lastSkillFact = null;
        prevSkillEndedSep = true;
        content = inline[2];
      }
    }

    const isBullet = /^[•·\-–—*]/.test(repairedLine);
    if (isBullet && section !== 'summary' && section !== 'skills' && section !== 'interests') {
      if (section === 'opensource' && currentGroup.length > 0) {
        ossBuffer.push(cleanedLine);
        continue;
      }
      if (current) {
        appendDescription(current, cleanedLine);
        continue;
      }
    }

    dispatch(content, lines[lineIndex + 1]);
  }

  flushOssBuffer();

  // Whole-text skills scan (pre-existing behaviour), with alias-aware
  // dedupe so e.g. PostgreSQL/postgres and Node.js/nodejs collapse to one.
  // Word-boundary matching avoids substring traps (e.g. "git" inside
  // "github"); standalone "ai" is skipped here (explicitly listed skills
  // in a Skills section are still kept via pushSkills).
  const textLower = text.toLowerCase();
  SKILL_TOKENS.forEach((token, index) => {
    if (token === 'ai') return;
    const key = canonicalSkillKey(token);
    const covered = facts.some(
      (fact) => fact.kind === 'skill' && (canonicalSkillKey(fact.label) === key || canonicalSkillKey(fact.label).startsWith(`${key} `)),
    );
    if (covered) return;
    if (SKILL_TOKEN_REGEXES[index].test(textLower)) {
      pushUnique(facts, { kind: 'skill', label: skillDisplayLabel(token), confidence: 0.8 });
    }
  });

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
