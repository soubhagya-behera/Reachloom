import { prisma } from '../db/client.js';
import { HttpError } from '../errors.js';
import { polishDraft, type GenerationMode } from './aiService.js';
import { scoreCandidate } from './matchingService.js';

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
  const lastSpace = cut.lastIndexOf(' ');
  return (lastSpace > 40 ? cut.slice(0, lastSpace) : cut).replace(/[,;:]+$/, '');
}

function lowerFirst(label: string): string {
  if (label.length > 1 && /[a-z]/.test(label.charAt(1))) {
    return label.charAt(0).toLowerCase() + label.slice(1);
  }
  return label;
}

export interface DraftBodyInput {
  founderName: string;
  founderRole: string;
  founderBio: string | null;
  founderExperience: string | null;
  startupName: string;
  startupSector: string;
  startupDescription: string;
  headline: string;
  skills: string[];
  interests: string[];
  reasonLabels: string[];
  tone: 'concise' | 'warm' | 'direct';
}

export function buildDraftBody(input: DraftBodyInput): string {
  const opening = input.tone === 'warm' ? 'Hope you are well.' : input.tone === 'direct' ? 'Getting straight to the point.' : 'Quick note.';
  const founderLine = input.founderExperience
    ? `Your experience includes ${trimSentence(input.founderExperience)}.`
    : input.founderBio && !input.founderBio.toLowerCase().startsWith('listed as')
      ? `Your work as ${input.founderRole} stood out: ${trimSentence(input.founderBio)}.`
      : `You are ${input.founderRole} at ${input.startupName}.`;
  const backgroundLine = `My background is ${input.headline}${input.skills.length ? `, with skills in ${input.skills.slice(0, 4).join(', ')}` : ''}${input.interests.length ? `, and I am interested in ${input.interests.slice(0, 3).join(', ')}` : ''}.`;
  const overlapLine = input.reasonLabels.length > 0
    ? `A shared thread stood out: ${input.reasonLabels.slice(0, 2).map(lowerFirst).join('; ')}.`
    : `I wanted to reach out to learn more about what you are building at ${input.startupName}.`;

  return [
    `Hi ${firstName(input.founderName)},`,
    '',
    opening,
    `I came across ${input.startupName}, described as "${trimSentence(input.startupDescription, 160)}".`,
    founderLine,
    overlapLine,
    backgroundLine,
    'Would you be open to a short conversation about what you are building?',
    '',
    'Best regards',
  ].join('\n');
}

export async function generateDraft(sessionId: string, founderId: string, tone: 'concise' | 'warm' | 'direct' = 'concise') {
  const profile = await prisma.userProfile.findFirst({
    where: { sessionId },
    orderBy: { createdAt: 'desc' },
    include: { facts: true },
  });
  if (!profile) throw new HttpError(404, 'NOT_FOUND', 'No profile for this session');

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
  const interests = confirmed.filter((fact) => fact.kind === 'interest').map((fact) => fact.label.trim());

  const subject = `Re: building in ${founder.startup.sector}`;
  const body = buildDraftBody({
    founderName: founder.name,
    founderRole: founder.role,
    founderBio: founder.bio,
    founderExperience: founder.experience,
    startupName: founder.startup.name,
    startupSector: founder.startup.sector,
    startupDescription: founder.startup.description,
    headline: profile.headline,
    skills,
    interests,
    reasonLabels: match.reasons.map((reason) => reason.label),
    tone,
  });

  const allowedText = [
    profile.headline,
    profile.summary ?? '',
    ...confirmed.map((fact) => fact.label),
    ...match.reasons.map((reason) => reason.label),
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
  const profile = await prisma.userProfile.findFirst({ where: { sessionId }, orderBy: { createdAt: 'desc' } });
  if (!profile) throw new HttpError(404, 'NOT_FOUND', 'No profile for this session');
  return prisma.outreachDraft.findMany({
    where: { profileId: profile.id },
    include: { founder: { include: { startup: { include: { source: true } }, source: true } } },
    orderBy: { updatedAt: 'desc' },
  });
}

export async function updateDraft(sessionId: string, draftId: string, patch: { subject: string; body: string }) {
  const profile = await prisma.userProfile.findFirst({ where: { sessionId }, orderBy: { createdAt: 'desc' } });
  if (!profile) throw new HttpError(404, 'NOT_FOUND', 'No profile for this session');
  const draft = await prisma.outreachDraft.findFirst({ where: { id: draftId, profileId: profile.id } });
  if (!draft) throw new HttpError(404, 'NOT_FOUND', 'Draft not found');
  return prisma.outreachDraft.update({
    where: { id: draftId },
    data: { subject: patch.subject, body: patch.body, version: { increment: 1 } },
  });
}
