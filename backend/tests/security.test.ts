import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { prisma } from '../src/db/client.js';

const app = createApp();

async function withProfile(agent: ReturnType<typeof request.agent>) {
  await agent
    .post('/api/profile')
    .send({ headline: 'Security test profile', facts: [{ kind: 'skill', label: 'React' }] })
    .expect(201);
}

describe('anonymous session isolation', () => {
  it('never exposes another session outreach events for a shared founder', async () => {
    const founder = await prisma.founder.findFirstOrThrow();
    const alice = request.agent(app);
    const bob = request.agent(app);
    await withProfile(alice);
    await withProfile(bob);

    const aliceDraft = await alice.post('/api/drafts/generate').send({ founderId: founder.id }).expect(201);
    await alice
      .patch(`/api/outreach/${founder.id}/state`)
      .send({ state: 'contacted', note: 'alice-private-note' })
      .expect(200);

    const bobEvents = await bob.get('/api/outreach/events').expect(200);
    expect(bobEvents.body).toHaveLength(0);
    expect(JSON.stringify(bobEvents.body)).not.toContain('alice-private-note');

    const bobDraft = await bob.post('/api/drafts/generate').send({ founderId: founder.id }).expect(201);
    expect(bobDraft.body.id).not.toBe(aliceDraft.body.id);
    const bobScoped = await bob.get(`/api/outreach/events?founderId=${founder.id}`).expect(200);
    expect(bobScoped.body.every((event: { draftId?: string }) => event.draftId === bobDraft.body.id)).toBe(true);
    expect(JSON.stringify(bobScoped.body)).not.toContain('alice-private-note');
  });

  it('refuses to record outreach for a founder the session has not drafted', async () => {
    const founder = await prisma.founder.findFirstOrThrow();
    const agent = request.agent(app);
    await withProfile(agent);
    await agent
      .patch(`/api/outreach/${founder.id}/state`)
      .send({ state: 'contacted' })
      .expect(404);
  });
});

describe('PDF upload validation', () => {
  it('rejects a non-PDF mimetype', async () => {
    const agent = request.agent(app);
    await agent
      .post('/api/profile/resume')
      .attach('file', Buffer.from('not a pdf'), { filename: 'resume.pdf', contentType: 'text/plain' })
      .expect(415);
  });

  it('rejects a file with a PDF name but no PDF magic bytes', async () => {
    const agent = request.agent(app);
    await agent
      .post('/api/profile/resume')
      .attach('file', Buffer.from('plain text pretending to be a pdf'), {
        filename: 'resume.pdf',
        contentType: 'application/pdf',
      })
      .expect(422);
  });
});
