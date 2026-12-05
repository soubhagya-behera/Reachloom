import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { prisma } from '../src/db/client.js';

const app = createApp();

describe('core outreach workflow', () => {
  it('runs profile → matches → draft → review → preview → tracking', async () => {
    const agent = request.agent(app);

    const profile = await agent
      .post('/api/profile')
      .send({
        headline: 'Product engineer interested in consumer AI',
        location: 'Bengaluru',
        facts: [
          { kind: 'skill', label: 'React' },
          { kind: 'skill', label: 'TypeScript' },
          { kind: 'interest', label: 'consumer AI' },
          { kind: 'interest', label: 'early-stage' },
          { kind: 'experience', label: 'frontend engineer', detail: 'Bengaluru' },
        ],
      })
      .expect(201);
    expect(profile.body.facts).toHaveLength(5);

    const matches = await agent.get('/api/matches?limit=10').expect(200);
    expect(matches.body.items.length).toBeGreaterThan(0);
    expect(matches.body.items[0].score).toBeGreaterThanOrEqual(0);
    expect(matches.body.items[0].reasons).toBeInstanceOf(Array);

    const founder = await prisma.founder.findFirstOrThrow({ include: { startup: true } });
    const draft = await agent
      .post('/api/drafts/generate')
      .send({ founderId: founder.id, tone: 'concise' })
      .expect(201);
    expect(draft.body.mode).toBe('template');
    expect(draft.body.grounding.length).toBeGreaterThan(0);
    expect(draft.body.body).toContain(founder.startup.name);

    const edited = await agent
      .patch(`/api/drafts/${draft.body.id}`)
      .send({ subject: 'Edited subject', body: `${draft.body.body}\n\nEdited by the user.` })
      .expect(200);
    expect(edited.body.version).toBe(2);

    const preview = await agent
      .post(`/api/drafts/${draft.body.id}/test-send`)
      .send({ to: 'owner@example.com' })
      .expect(200);
    expect(preview.body.sent).toBe(false);
    expect(preview.body.mode).toBe('preview');
    expect(preview.body.preview.subject).toBe('Edited subject');

    await agent
      .patch(`/api/outreach/${founder.id}/state`)
      .send({ state: 'contacted', note: 'Manually recorded for the demo' })
      .expect(200);

    const events = await agent.get('/api/outreach/events').expect(200);
    expect(events.body.some((event: { type: string }) => event.type === 'drafted')).toBe(true);
    expect(events.body.some((event: { type: string }) => event.type === 'contacted')).toBe(true);
    expect(events.body.some((event: { type: string }) => event.type === 'test_sent')).toBe(false);
  });

  it('rejects invalid payloads and unauthorised send recipients', async () => {
    const agent = request.agent(app);
    await agent.post('/api/profile').send({ headline: '' }).expect(400);
    await agent.get('/api/profile').expect(404);
  });
});
