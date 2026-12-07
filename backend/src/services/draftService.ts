import { prisma } from '../db/client.js';
import { HttpError } from '../errors.js';
import { polishDraft, type GenerationMode } from './aiService.js';
import { scoreCandidate } from './matchingService.js';
import { requireProfile } from './profileService.js';

interface Grounding {
  claim: string;
  evidenceId: string | null;
}

function firstName(name: string): string {
  return name.split(' ')[0] ?? name;
}

function trimSentence(text: string, max = 180): string {
  const collapsed = text.replace(/\s+/g, ' ').trim();
  const withoutFinalPeriod = collapsed.endsWith('.') ? collapsed.slice(0, -1) : collapsed;
  if (withoutFinalPeriod.length <= max) return withoutFinalPeriod;
  const cut = withoutFinalPeriod.slice(0, max);
  const sentenceEnd = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('? '));
  if (sentenceEnd > 40) return cut.slice(0, sentenceEnd).replace(/[,;:]+$/, '');
  const comma = cut.lastIndexOf(', ');
  if (comma > 40) return cut.slice(0, comma).trim().replace(/[,;:]+$/, '');
  const lastSpace = cut.lastIndexOf(' ');
  return (lastSpace > 40 ? cut.slice(0, lastSpace) : cut).replace(/[,;:]+$/, '');
}

function lowerFirst(label: string): string {
  if (label.length > 1 && /[a-z]/.test(label.charAt(1))) {
    return label.charAt(0).toLowerCase() + label.slice(1);
  }
  // Single-letter opener word ("A personal-finance companion …") also reads
  // as a continuation after an em dash; acronyms ("AI agents …") stay put.
  if (/^[A-Z]\s/.test(label)) {
    return label.charAt(0).toLowerCase() + label.slice(1);
  }
  return label;
}

function firstSentence(text: string): string {
  const collapsed = text.replace(/\s+/g, ' ').trim().replace(/\.$/, '');
  const boundary = collapsed.indexOf('. ');
  const sentence = boundary >= 0 ? collapsed.slice(0, boundary) : collapsed;
  return trimSentence(sentence, 160);
}

function joinList(items: string[]): string {
  if (items.length <= 1) return items[0] ?? '';
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}

function withArticle(phrase: string): string {
  const firstWord = phrase.split(/\s+/)[0] ?? phrase;
  if (/^(a|an|the)$/i.test(firstWord)) return phrase;
  const article = /^[aeiou]/i.test(firstWord) ? 'an' : 'a';
  return `${article} ${phrase}`;
}

function candidateIntro(headline: string, experiences: string[], skills: string[]): string | null {
  const lines: string[] = [];
  const trimmed = headline.trim().replace(/\.$/, '');
  const usableHeadline = trimmed.length > 0 && trimmed.toLowerCase() !== 'resume background';
  if (usableHeadline) {
    if (/^I\b/.test(trimmed)) {
      lines.push(`${trimmed}.`);
    } else {
      lines.push(`I'm ${withArticle(trimmed)}.`);
    }
  }
  const experienceLabels = experiences.map((label) => label.trim().replace(/\.$/, '')).filter(Boolean).slice(0, 3);
  if (experienceLabels.length > 0) {
    lines.push(`My experience includes ${joinList(experienceLabels)}.`);
  }
  const sortedSkills = skills.map((skill) => skill.trim().replace(/\.$/, '')).filter(Boolean).sort((a, b) => a.localeCompare(b));
  if (sortedSkills.length > 0) {
    lines.push(`My skills include ${joinList(sortedSkills.slice(0, 5))}.`);
  }
  return lines.length > 0 ? lines.join(' ') : null;
}

function isEmployerList(experience: string): boolean {
  const withoutParens = experience.replace(/\([^)]*\)/g, ' ');
  const tokens = withoutParens.split(/[^A-Za-z0-9]+/).filter(Boolean);
  if (tokens.length === 0) return false;
  return tokens.every((token) => /^[A-Z0-9]/.test(token) || ['and', 'of', 'the', 'at', 'in'].includes(token.toLowerCase()));
}

export interface MatchReasonLike {
  factor: string;
  label: string;
}

// Humanizes match reasons for the email body. Internal factor labels (e.g.
// "Shared experience domain: service") never reach the draft: only a genuine
// shared skill or sector interest produces an overlap claim, phrased in plain
// language. Weak/noise reasons (experience domain, education, location, stage
// fit) yield no claim, so weak matches read as neutral introductions.
export function humanizeMatch(
  reasons: MatchReasonLike[],
  context: { startupName: string; startupSector: string },
): { overlapSentence: string | null; sharedSkill: string | null } {
  const skillReason = reasons.find((reason) => reason.factor === 'shared_skill');
  if (skillReason) {
    const skill = skillReason.label.replace(/^Shared skill:\s*/i, '').trim();
    if (skill) {
      return {
        overlapSentence: `I noticed ${context.startupName}'s work around ${skill}, which is part of my background.`,
        sharedSkill: skill,
      };
    }
  }
  if (reasons.some((reason) => reason.factor === 'sector_interest')) {
    const sectorSentence = context.startupSector.charAt(0).toUpperCase() + context.startupSector.slice(1);
    return {
      overlapSentence: `${sectorSentence} is an area I'm interested in, and ${context.startupName} stood out.`,
      sharedSkill: null,
    };
  }
  return { overlapSentence: null, sharedSkill: null };
}

export function buildSubject(input: { startupName: string; sharedSkill: string | null }): string {
  return input.sharedSkill
    ? `Your work in ${input.sharedSkill} — brief intro`
    : `Introduction — ${input.startupName}`;
}

export interface DraftBodyInput {
  founderName: string;
  founderRole: string;
  founderExperience: string | null;
  startupName: string;
  startupDescription: string;
  headline: string;
  experiences: string[];
  skills: string[];
  candidateName: string | null;
  overlapSentence: string | null;
  tone: 'concise' | 'warm' | 'direct';
}

export function buildDraftBody(input: DraftBodyInput): string {
  const founderLine = input.founderExperience && isEmployerList(input.founderExperience)
    ? `Your experience includes ${trimSentence(input.founderExperience)}.`
    : `I saw you're ${input.founderRole} at ${input.startupName}.`;
  let description = firstSentence(input.startupDescription);
  if (description.startsWith(`${input.startupName} `)) {
    description = lowerFirst(description.slice(input.startupName.length + 1));
  } else {
    description = lowerFirst(description);
  }
  const reachOutLine = input.overlapSentence
    ?? `I'm reaching out to learn more about what you're building at ${input.startupName}.`;
  const intro = candidateIntro(input.headline, input.experiences, input.skills);
  const signOff = input.candidateName ? `Best regards,\n${input.candidateName}` : 'Best regards';

  const paragraphs = [
    `Hi ${firstName(input.founderName)},`,
    ...(input.tone === 'warm' ? ["Hope you're well."] : []),
    `I came across ${input.startupName} — ${description}.`,
    founderLine,
    reachOutLine,
    ...(intro ? [intro] : []),
    "Would you be open to a short conversation about what you're building?",
  ];
  return `${paragraphs.join('\n\n')}\n\n${signOff}`;
}

export async function generateDraft(sessionId: string, founderId: string, tone: 'concise' | 'warm' | 'direct' = 'concise') {
  const profile = await requireProfile(sessionId);

  const founder = await prisma.founder.findUnique({
    where: { id: founderId },
    include: { startup: { include: { source: true } }, source: true },
  });
  if (!founder) throw new HttpError(404, 'NOT_FOUND', 'Founder not found');

  const confirmed = profile.facts.filter((fact) => fact.confirmed);
  const match = scoreCandidate(confirmed, profile.location, founder);
  const startupEvidence = founder.startup.sourceId;
  const founderEvidence = founder.sourceId;

  const grounding: Grounding[] = [
    { claim: `${founder.startup.name} description`, evidenceId: startupEvidence },
    { claim: `${founder.name} role and background`, evidenceId: founderEvidence },
    { claim: 'Your confirmed profile facts (headline, skills and interests)', evidenceId: null },
  ];
  if (match.reasons.length > 0) {
    grounding.push({
      claim: `Match reason: ${match.reasons[0].label}`,
      evidenceId: match.reasons[0].evidenceId ?? founderEvidence,
    });
  }

  const existing = await prisma.outreachDraft.findUnique({
    where: { profileId_founderId: { profileId: profile.id, founderId } },
  });
  if (existing) {
    return { ...existing, grounding, existingDraft: true as const };
  }

  const skills = confirmed.filter((fact) => fact.kind === 'skill').map((fact) => fact.label.trim());
  const experiences = confirmed.filter((fact) => fact.kind === 'experience').map((fact) => fact.label.trim());
  const candidateName = profile.name?.trim() ? profile.name.trim() : null;
  const { overlapSentence, sharedSkill } = humanizeMatch(match.reasons, {
    startupName: founder.startup.name,
    startupSector: founder.startup.sector,
  });

  const subject = buildSubject({ startupName: founder.startup.name, sharedSkill });
  const body = buildDraftBody({
    founderName: founder.name,
    founderRole: founder.role,
    founderExperience: founder.experience,
    startupName: founder.startup.name,
    startupDescription: founder.startup.description,
    headline: profile.headline,
    experiences,
    skills,
    candidateName,
    overlapSentence,
    tone,
  });

  const allowedText = [
    profile.headline,
    profile.name ?? '',
    profile.summary ?? '',
    // Only the four assignment matching kinds may ground draft claims;
    // project/certification/open-source records do not silently become
    // draft signals (deliberate implementation would be required first).
    ...confirmed.filter((fact) => ['education', 'experience', 'skill', 'interest'].includes(fact.kind)).map((fact) => fact.label),
    overlapSentence ?? '',
    founder.name,
    founder.role,
    founder.bio ?? '',
    founder.experience ?? '',
    founder.background ?? '',
    founder.startup.name,
    founder.startup.sector,
    founder.startup.description,
  ].join(' ');
  const polished = await polishDraft({ subject, body, allowedText });
  const mode: GenerationMode = polished ? 'ollama_polished' : 'template';
  const finalSubject = polished?.subject ?? subject;
  const finalBody = polished?.body ?? body;

  const draft = await prisma.outreachDraft.create({
    data: {
      profileId: profile.id,
      founderId,
      subject: finalSubject,
      body: finalBody,
      mode,
      status: 'drafted',
    },
  });
  await prisma.outreachEvent.create({ data: { founderId, draftId: draft.id, type: 'drafted' } });

  return { ...draft, grounding, existingDraft: false as const };
}

export async function listDrafts(sessionId: string) {
  const profile = await requireProfile(sessionId);
  return prisma.outreachDraft.findMany({
    where: { profileId: profile.id },
    include: { founder: { include: { startup: { include: { source: true } }, source: true } } },
    orderBy: { updatedAt: 'desc' },
  });
}

export async function updateDraft(sessionId: string, draftId: string, patch: { subject: string; body: string }) {
  const profile = await requireProfile(sessionId);
  const draft = await prisma.outreachDraft.findFirst({ where: { id: draftId, profileId: profile.id } });
  if (!draft) throw new HttpError(404, 'NOT_FOUND', 'Draft not found');
  return prisma.outreachDraft.update({
    where: { id: draftId },
    data: { subject: patch.subject, body: patch.body, version: { increment: 1 } },
  });
}
