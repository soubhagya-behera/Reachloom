import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../src/app.js';
import { env } from '../src/config/env.js';
import { prisma } from '../src/db/client.js';

const mocks = vi.hoisted(() => ({ sendMail: vi.fn() }));

vi.mock('nodemailer', () => ({
  default: {
    createTransport: () => ({ sendMail: mocks.sendMail }),
  },
}));

const app = createApp();
const ALLOWED = 'owner-test@example.com';

function setMailConfig(enabled: boolean) {
  Object.assign(env, {
    SMTP_ENABLED: enabled ? 'true' : 'false',
    TEST_RECIPIENT_EMAIL: ALLOWED,
  });
}

async function setupDraft(agent: ReturnType<typeof request.agent>) {
  await agent
    .post('/api/profile')
    .send({ headline: 'SMTP test profile', facts: [{ kind: 'skill', label: 'React' }] })
    .expect(201);
  const founder = await prisma.founder.findFirstOrThrow();
  const draft = await agent.post('/api/drafts/generate').send({ founderId: founder.id }).expect(201);
  return { founder, draftId: draft.body.id as string };
}

describe('test-send delivery paths (mocked SMTP, nothing is actually sent)', () => {
  beforeEach(() => {
    mocks.sendMail.mockReset();
    mocks.sendMail.mockResolvedValue({ messageId: 'mocked-message-id' });
    setMailConfig(false);
  });

  afterEach(() => {
    setMailConfig(false);
  });

  it('SMTP disabled returns preview and never invokes the transport', async () => {
    const agent = request.agent(app);
    const { draftId } = await setupDraft(agent);
    const response = await agent
      .post(`/api/drafts/${draftId}/test-send`)
      .send({ to: ALLOWED })
      .expect(200);
    expect(response.body).toMatchObject({ sent: false, mode: 'preview' });
    expect(mocks.sendMail).not.toHaveBeenCalled();
  });

  it('SMTP enabled sends only to the permitted recipient and records test_sent', async () => {
    setMailConfig(true);
    const agent = request.agent(app);
    const { founder, draftId } = await setupDraft(agent);
    const response = await agent
      .post(`/api/drafts/${draftId}/test-send`)
      .send({ to: ALLOWED })
      .expect(200);
    expect(response.body).toMatchObject({ sent: true, mode: 'smtp', to: ALLOWED });
    expect(mocks.sendMail).toHaveBeenCalledTimes(1);
    expect(mocks.sendMail.mock.calls[0]?.[0]).toMatchObject({ to: ALLOWED });

    const events = await agent.get(`/api/outreach/events?founderId=${founder.id}`).expect(200);
    expect(events.body.some((event: { type: string }) => event.type === 'test_sent')).toBe(true);
    const draft = await prisma.outreachDraft.findUniqueOrThrow({ where: { id: draftId } });
    expect(draft.status).toBe('test_sent');
  });

  it('SMTP enabled rejects a non-allowed recipient with 403 and sends nothing', async () => {
    setMailConfig(true);
    const agent = request.agent(app);
    const { draftId } = await setupDraft(agent);
    await agent
      .post(`/api/drafts/${draftId}/test-send`)
      .send({ to: 'someone-else@example.com' })
      .expect(403);
    expect(mocks.sendMail).not.toHaveBeenCalled();
  });

  it('records no test_sent event and keeps draft status when sending fails', async () => {
    setMailConfig(true);
    mocks.sendMail.mockRejectedValueOnce(new Error('mocked SMTP failure'));
    const agent = request.agent(app);
    const { founder, draftId } = await setupDraft(agent);
    await agent.post(`/api/drafts/${draftId}/test-send`).send({ to: ALLOWED }).expect(500);

    const events = await agent.get(`/api/outreach/events?founderId=${founder.id}`).expect(200);
    expect(events.body.some((event: { type: string }) => event.type === 'test_sent')).toBe(false);
    const draft = await prisma.outreachDraft.findUniqueOrThrow({ where: { id: draftId } });
    expect(draft.status).toBe('drafted');
  });
});
