import { prisma } from '../db/client.js';
import { HttpError } from '../errors.js';
import { polishDraft, type GenerationMode } from './aiService.js';

interface Grounding {
  claim: string;
  evidenceId: string | null;
}

function firstName(name: string): string {
  return name.split(' ')[0] ?? name;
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
    include: { startup: true, source: true },
  });
  if (!founder) throw new HttpError(404, 'NOT_FOUND', 'Founder not found');

  const confirmed = profile.facts.filter((fact) => fact.confirmed);
  const skills = confirmed.filter((fact) => fact.kind === 'skill').map((fact) => fact.label);
  const interests = confirmed.filter((fact) => fact.kind === 'interest').map((fact) => fact.label);
  const startupEvidence = founder.startup.sourceId;
  const founderEvidence = founder.sourceId;

  const opening = tone === 'warm' ? 'Hope you are well.' : tone === 'direct' ? 'Getting straight to the point.' : 'Quick note.';
  const subject = `Re: building in ${founder.startup.sector}`;
  const body = [
    `Hi ${firstName(founder.name)},`,
    '',
    opening,
    `I came across ${founder.startup.name}, described as "${founder.startup.description.slice(0, 160)}".`,
    founder.bio ? `Your work as ${founder.role} — ${founder.bio.slice(0, 160)} — stood out.` : `Your role as ${founder.role} stood out.`,
    `My background is ${profile.headline}${skills.length ? `, with skills in ${skills.slice(0, 4).join(', ')}` : ''}${interests.length ? `, and I am interested in ${interests.slice(0, 3).join(', ')}` : ''}.`,
    `That overlap is why I wanted to reach out about ${founder.startup.sector}. Would you be open to a short conversation about what you are building?`,
    '',
    'Best,',
    profile.headline,
  ].join('\n');

  const grounding: Grounding[] = [
    { claim: `${founder.startup.name} description`, evidenceId: startupEvidence },
    { claim: `${founder.name} role and background`, evidenceId: founderEvidence },
  ];

  const allowedText = [profile.headline, profile.summary ?? '', ...confirmed.map((fact) => fact.label), founder.name, founder.role, founder.bio ?? '', founder.experience ?? '', founder.background ?? '', founder.startup.name, founder.startup.sector, founder.startup.description].join(' ');
  const polished = await polishDraft({ subject, body, allowedText });
  const mode: GenerationMode = polished ? 'ollama_polished' : 'template';
  const finalSubject = polished?.subject ?? subject;
  const finalBody = polished?.body ?? body;

  const existing = await prisma.outreachDraft.findUnique({
    where: { profileId_founderId: { profileId: profile.id, founderId } },
  });
  const draft = existing
    ? await prisma.outreachDraft.update({
        where: { id: existing.id },
        data: { subject: finalSubject, body: finalBody, mode, version: { increment: 1 } },
      })
    : await prisma.outreachDraft.create({
        data: {
          profileId: profile.id,
          founderId,
          subject: finalSubject,
          body: finalBody,
          mode,
          status: 'drafted',
        },
      });

  if (!existing) {
    await prisma.outreachEvent.create({ data: { founderId, draftId: draft.id, type: 'drafted' } });
  }

  return { ...draft, grounding };
}

export async function listDrafts(sessionId: string) {
  const profile = await prisma.userProfile.findFirst({ where: { sessionId }, orderBy: { createdAt: 'desc' } });
  if (!profile) throw new HttpError(404, 'NOT_FOUND', 'No profile for this session');
  return prisma.outreachDraft.findMany({
    where: { profileId: profile.id },
    include: { founder: { include: { startup: true } } },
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
