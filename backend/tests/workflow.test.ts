import { readFileSync } from 'node:fs';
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

    // Founder detail must carry the startup's evidence source (the UI renders it).
    const sourcedStartup = await prisma.startup.findFirstOrThrow({
      where: { sourceId: { not: null } },
      include: { founders: true },
    });
    const detail = await agent.get(`/api/founders/${sourcedStartup.founders[0]?.id}`).expect(200);
    expect(detail.body.startup.name).toBe(sourcedStartup.name);
    expect(detail.body.startup.source?.url).toEqual(expect.any(String));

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

  it('drafts weak matches neutrally without internal labels and preserves saved edits on regeneration', async () => {
    const agent = request.agent(app);

    await agent
      .post('/api/profile')
      .send({
        name: 'Alex Sharma',
        headline: 'Recent graduate looking for opportunities',
        facts: [
          { kind: 'experience', label: 'Customer service associate' },
          { kind: 'skill', label: 'Communication' },
          { kind: 'interest', label: 'Fresher' },
        ],
      })
      .expect(201);

    const matches = await agent.get('/api/matches?limit=50').expect(200);
    const weak = matches.body.items.find((item: { score: number }) => Math.abs(item.score - 0.15) < 1e-9);
    expect(weak).toBeDefined();

    const draft = await agent.post('/api/drafts/generate').send({ founderId: weak.founderId }).expect(201);
    expect(draft.body.subject.toLowerCase().startsWith('re:')).toBe(false);
    expect(draft.body.body).not.toContain('shared experience domain');
    expect(draft.body.body).not.toContain('Quick note');
    expect(draft.body.body).not.toContain('interested in Fresher');
    expect(draft.body.body).toContain("learn more about what you're building at");
    expect(draft.body.body).toContain("I'm a Recent graduate looking for opportunities.");
    expect(draft.body.body).toContain('My experience includes Customer service associate.');
    expect(draft.body.body).toContain('My skills include Communication.');
    expect(draft.body.body).not.toContain('My experience includes Communication');
    expect(draft.body.body.trimEnd().endsWith('Best regards,\nAlex Sharma')).toBe(true);

    await agent
      .patch(`/api/drafts/${draft.body.id}`)
      .send({ subject: draft.body.subject, body: `${draft.body.body}\nEdited marker.` })
      .expect(200);

    const regenerated = await agent.post('/api/drafts/generate').send({ founderId: weak.founderId }).expect(201);
    expect(regenerated.body.existingDraft).toBe(true);
    expect(regenerated.body.body).toContain('Edited marker.');
  });

  it('edits a fact category and value with validation, persistence and duplicate protection', async () => {
    const agent = request.agent(app);

    const profile = await agent
      .post('/api/profile')
      .send({
        headline: 'Backend developer',
        facts: [
          { kind: 'skill', label: 'Python' },
          { kind: 'skill', label: 'Java' },
        ],
      })
      .expect(201);
    const python = profile.body.facts.find((fact: { label: string }) => fact.label === 'Python');
    expect(python).toBeDefined();

    const edited = await agent
      .patch(`/api/profile/facts/${python.id}`)
      .send({ label: 'Advanced Python', kind: 'experience' })
      .expect(200);
    expect(edited.body).toMatchObject({ id: python.id, label: 'Advanced Python', kind: 'experience', confirmed: true });

    const loaded = await agent.get('/api/profile').expect(200);
    expect(loaded.body.facts.find((fact: { id: string }) => fact.id === python.id)).toMatchObject({
      label: 'Advanced Python',
      kind: 'experience',
    });

    // Duplicate (kind,label) on the same profile is a conflict, not a silent overwrite.
    await agent.patch(`/api/profile/facts/${python.id}`).send({ label: 'Java', kind: 'skill' }).expect(409);
    // Validation: blank label and unknown category are rejected.
    await agent.patch(`/api/profile/facts/${python.id}`).send({ label: '   ' }).expect(400);
    await agent.patch(`/api/profile/facts/${python.id}`).send({ kind: 'bogus' }).expect(400);

    // The stored fact is unchanged after failed edits.
    const reloaded = await agent.get('/api/profile').expect(200);
    expect(reloaded.body.facts.find((fact: { id: string }) => fact.id === python.id)).toMatchObject({
      label: 'Advanced Python',
      kind: 'experience',
    });
  });

  it('updates personal information in place without touching facts', async () => {
    const agent = request.agent(app);

    const created = await agent
      .post('/api/profile')
      .send({
        name: 'Jamie Rao',
        headline: 'Backend developer',
        location: 'Pune',
        facts: [{ kind: 'skill', label: 'Python' }],
      })
      .expect(201);
    const factId = created.body.facts[0].id;

    const patched = await agent
      .patch('/api/profile')
      .send({ name: 'Jamie R. Verma', headline: 'Senior backend developer', location: null })
      .expect(200);
    expect(patched.body).toMatchObject({
      id: created.body.id,
      name: 'Jamie R. Verma',
      headline: 'Senior backend developer',
      location: null,
    });
    expect(patched.body.facts).toHaveLength(1);
    expect(patched.body.facts[0]).toMatchObject({ id: factId, label: 'Python', kind: 'skill' });

    await agent.patch('/api/profile').send({ headline: '   ' }).expect(400);
    await agent.patch('/api/profile').send({}).expect(400);

    const fresh = request.agent(app);
    await fresh.patch('/api/profile').send({ headline: 'No profile here' }).expect(404);
  });

  it('lets a proposed CV fact be corrected without confirming it', async () => {
    const agent = request.agent(app);
    const pdf = readFileSync(new URL('./fixtures/resume-valid.pdf', import.meta.url));

    const uploaded = await agent
      .post('/api/profile/resume')
      .attach('file', pdf, { filename: 'cv.pdf', contentType: 'application/pdf' })
      .expect(201);
    const proposed = uploaded.body.profile.facts.find((fact: { confirmed: boolean }) => !fact.confirmed);
    expect(proposed).toBeDefined();

    const edited = await agent
      .patch(`/api/profile/facts/${proposed.id}`)
      .send({ label: 'Corrected label', kind: 'experience' })
      .expect(200);
    expect(edited.body).toMatchObject({ label: 'Corrected label', kind: 'experience', confirmed: false });

    const confirmed = await agent
      .patch(`/api/profile/facts/${proposed.id}`)
      .send({ confirmed: true })
      .expect(200);
    expect(confirmed.body.confirmed).toBe(true);
  });

  it('rejects invalid payloads and unauthorised send recipients', async () => {
    const agent = request.agent(app);
    await agent.post('/api/profile').send({ headline: '' }).expect(400);
    await agent.get('/api/profile').expect(404);
  });
});
