import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import { prisma } from '../db/client.js';
import { HttpError } from '../errors.js';

async function ownedDraft(sessionId: string, draftId: string) {
  const profile = await prisma.userProfile.findFirst({ where: { sessionId }, orderBy: { createdAt: 'desc' } });
  if (!profile) throw new HttpError(404, 'NOT_FOUND', 'No profile for this session');
  const draft = await prisma.outreachDraft.findFirst({
    where: { id: draftId, profileId: profile.id },
    include: { founder: true },
  });
  if (!draft) throw new HttpError(404, 'NOT_FOUND', 'Draft not found');
  return draft;
}

export async function testSend(sessionId: string, draftId: string, requestedTo: string) {
  const draft = await ownedDraft(sessionId, draftId);

  if (env.SMTP_ENABLED !== 'true' || !env.TEST_RECIPIENT_EMAIL) {
    return {
      sent: false,
      mode: 'preview' as const,
      preview: { subject: draft.subject, body: draft.body },
    };
  }

  const recipient = env.TEST_RECIPIENT_EMAIL.toLowerCase();
  if (requestedTo.toLowerCase() !== recipient) {
    throw new HttpError(403, 'RECIPIENT_NOT_ALLOWED', 'Only the configured test recipient is allowed');
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST ?? 'localhost',
    port: Number(process.env.SMTP_PORT ?? 1025),
    secure: false,
    auth: process.env.SMTP_USER
      ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD }
      : undefined,
  });
  await transporter.sendMail({
    from: process.env.SMTP_FROM ?? 'reachloom@localhost',
    to: recipient,
    subject: `[Reachloom test] ${draft.subject}`,
    text: draft.body,
  });

  await prisma.outreachEvent.create({
    data: { founderId: draft.founderId, draftId: draft.id, type: 'test_sent', note: 'Test send to configured owner address' },
  });
  await prisma.outreachDraft.update({ where: { id: draft.id }, data: { status: 'test_sent' } });
  return { sent: true, mode: 'smtp' as const, to: recipient };
}

export async function listEvents(sessionId: string, founderId?: string) {
  const profile = await prisma.userProfile.findFirst({ where: { sessionId }, orderBy: { createdAt: 'desc' } });
  if (!profile) throw new HttpError(404, 'NOT_FOUND', 'No profile for this session');
  const drafts = await prisma.outreachDraft.findMany({
    where: { profileId: profile.id, ...(founderId ? { founderId } : {}) },
    select: { id: true },
  });
  if (founderId !== undefined && drafts.length === 0) {
    throw new HttpError(404, 'NOT_FOUND', 'No draft for this founder in the current session');
  }
  const events = await prisma.outreachEvent.findMany({
    where: { draftId: { in: drafts.map((draft) => draft.id) } },
    include: { draft: { include: { founder: { include: { startup: true } } } } },
    orderBy: { occurredAt: 'desc' },
  });
  return events.map((event) => ({
    ...event,
    founderName: event.draft?.founder.name ?? null,
    startupName: event.draft?.founder.startup.name ?? null,
  }));
}

export async function setOutreachState(
  sessionId: string,
  founderId: string,
  state: 'contacted' | 'replied' | 'follow_up',
  note?: string,
) {
  const profile = await prisma.userProfile.findFirst({ where: { sessionId }, orderBy: { createdAt: 'desc' } });
  if (!profile) throw new HttpError(404, 'NOT_FOUND', 'No profile for this session');
  const draft = await prisma.outreachDraft.findFirst({ where: { profileId: profile.id, founderId } });
  if (!draft) throw new HttpError(404, 'NOT_FOUND', 'Generate a draft for this founder before recording outreach');
  const event = await prisma.outreachEvent.create({
    data: { founderId, draftId: draft.id, type: state, note: note ?? 'Manually recorded' },
  });
  await prisma.outreachDraft.update({ where: { id: draft.id }, data: { status: state } });
  return event;
}
