import { createHash, randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import type { ProfileFact } from '@prisma/client';
import { createApp } from '../src/app.js';
import { scoreCandidate } from '../src/services/matchingService.js';
import { prisma } from '../src/db/client.js';
import {
  deleteFact,
  findConflictTarget,
  findProfileBySession,
  ingestResumeText,
  updateFact,
} from '../src/services/profileService.js';

const app = createApp();
const fixturePdf = readFileSync(new URL('./fixtures/resume-valid.pdf', import.meta.url));

async function newWorkspace() {
  const token = randomBytes(32).toString('hex');
  const session = await prisma.demoSession.create({
    data: {
      tokenHash: createHash('sha256').update(token).digest('hex'),
      expiresAt: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000),
    },
  });
  return { sessionId: session.id, token };
}

// CV1 extracts exactly 6 facts: 1 education, 1 experience, 1 skill, 3 interests.
// (Fixture texts avoid the extractor's substring skill traps such as "ai".)
const CV1 = `B.Tech Computer Science, IIT Delhi, 2020-2024
Frontend Engineer Intern at Acme
Skills: Python
Interests: fintech, early-stage startups, mobile apps`;

// CV2 extracts 6 facts: the Globex experience (conflicts with the confirmed
// Acme experience), React + TypeScript (new), and duplicates of the
// confirmed Python skill and two interests.
const CV2 = `Frontend Engineer Intern at Globex
PYTHON, React, TypeScript
Interests: fintech, mobile apps`;

async function ingestAndConfirmAll(sessionId: string, text: string) {
  const result = await ingestResumeText(sessionId, text);
  for (const fact of result.profile.facts.filter((item) => !item.confirmed)) {
    await updateFact(sessionId, fact.id, { confirmed: true });
  }
  return result;
}

describe('anonymous workspace identity (E)', () => {
  it('issues an opaque HttpOnly SameSite cookie with a 180-day expiry and no token in storage', async () => {
    const res = await request(app).get('/api/profile').expect(404);
    const cookie = (res.headers['set-cookie'] as string[])[0] ?? '';
    expect(cookie.startsWith('reachloom_session=')).toBe(true);
    expect(cookie).toContain('HttpOnly');
    expect(cookie).toContain('SameSite=Lax');
    expect(cookie).toContain('Path=/');
    const expires = new Date(cookie.match(/Expires=([^;]+)/)?.[1] ?? '');
    expect(expires.getTime()).toBeGreaterThan(Date.now() + 170 * 24 * 60 * 60 * 1000);
    // Only the hash is stored server-side; the raw token is not a DB value.
    const sessions = await prisma.demoSession.findMany({ select: { tokenHash: true } });
    const raw = cookie.split(';')[0]?.split('=')[1] ?? '';
    expect(raw.length).toBeGreaterThanOrEqual(32);
    expect(sessions.some((s) => s.tokenHash === raw)).toBe(false);
    expect(sessions.some((s) => s.tokenHash === createHash('sha256').update(raw).digest('hex'))).toBe(true);
  });

  it('restores the same workspace from the cookie alone (refresh / new tab / browser restart)', async () => {
    const first = await request(app).get('/api/profile').expect(404);
    const cookiePair = ((first.headers['set-cookie'] as string[])[0] ?? '').split(';')[0];
    const created = await request(app)
      .post('/api/profile')
      .set('Cookie', cookiePair)
      .send({ headline: 'Returning engineer', facts: [{ kind: 'skill', label: 'Python' }] })
      .expect(201);

    // A brand-new client presenting only the persisted cookie (the restart
    // case) recovers the same profile.
    const restored = await request(app).get('/api/profile').set('Cookie', cookiePair).expect(200);
    expect(restored.body.id).toBe(created.body.id);
    expect(restored.body.facts).toHaveLength(1);
  });

  it('sliding renewal extends a workspace that is used before it expires', async () => {
    const { sessionId, token } = await newWorkspace();
    await prisma.userProfile.create({ data: { sessionId, headline: 'Long-lived visitor' } });
    const soon = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await prisma.demoSession.update({ where: { id: sessionId }, data: { expiresAt: soon } });

    await request(app).get('/api/profile').set('Cookie', `reachloom_session=${token}`).expect(200);

    const after = await prisma.demoSession.findUniqueOrThrow({ where: { id: sessionId } });
    expect(after.expiresAt.getTime()).toBeGreaterThan(Date.now() + 170 * 24 * 60 * 60 * 1000);
  });

  it('an expired workspace is not silently resurrected: a fresh workspace is issued and old rows stay unreachable', async () => {
    const { sessionId, token } = await newWorkspace();
    const profile = await prisma.userProfile.create({ data: { sessionId, headline: 'Expired visitor' } });
    await prisma.demoSession.update({ where: { id: sessionId }, data: { expiresAt: new Date(Date.now() - 1000) } });

    const res = await request(app).get('/api/profile').set('Cookie', `reachloom_session=${token}`).expect(404);
    expect(res.headers['set-cookie']).toBeDefined();

    // The old rows still exist (nothing was deleted or migrated across),
    // but the expired token no longer reaches them.
    expect(await prisma.userProfile.findUnique({ where: { id: profile.id } })).not.toBeNull();
  });
});

describe('single profile per workspace (A, B)', () => {
  it('first visit: manual save creates the profile once; a second save merges instead of replacing', async () => {
    const agent = request.agent(app);
    const created = await agent
      .post('/api/profile')
      .send({
        headline: 'Backend developer',
        facts: [
          { kind: 'skill', label: 'Python' },
          { kind: 'education', label: 'MCA' },
        ],
      })
      .expect(201);

    const merged = await agent
      .post('/api/profile')
      .send({
        headline: 'Senior backend developer',
        facts: [
          { kind: 'skill', label: '  python ' },
          { kind: 'skill', label: 'Java' },
        ],
      })
      .expect(200);

    expect(merged.body.id).toBe(created.body.id);
    expect(merged.body.headline).toBe('Senior backend developer');
    // Python + MCA preserved, case/whitespace duplicate skipped, Java added.
    expect(merged.body.facts).toHaveLength(3);

    const row = await prisma.userProfile.findUniqueOrThrow({ where: { id: created.body.id } });
    expect(await prisma.userProfile.count({ where: { sessionId: row.sessionId } })).toBe(1);
  });

  it('upload CV1, confirm all facts, then CV2 adds only new facts to the same profile (5+3 arithmetic on canonical keys)', async () => {
    const { sessionId } = await newWorkspace();
    const first = await ingestResumeText(sessionId, CV1);
    expect(first.batch.totalExtracted).toBe(6);
    expect(first.addedCount).toBe(6);
    expect(first.profile.facts.every((fact) => !fact.confirmed && fact.extractionBatchId === first.batch.id)).toBe(true);

    for (const fact of first.profile.facts) {
      await updateFact(sessionId, fact.id, { confirmed: true });
    }
    const afterCv1 = await findProfileBySession(sessionId);
    expect(afterCv1?.facts.filter((fact) => fact.confirmed)).toHaveLength(6);

    const second = await ingestResumeText(sessionId, CV2);
    expect(second.profile.id).toBe(first.profile.id);
    expect(second.addedCount).toBe(3);
    expect(second.duplicatesSkipped).toBe(3);
    expect(second.conflictCount).toBe(1);
    // Nothing confirmed was removed or altered by the upload itself.
    const duringReview = await findProfileBySession(sessionId);
    expect(duringReview?.facts.filter((fact) => fact.confirmed)).toHaveLength(6);
    expect(await prisma.userProfile.count({ where: { sessionId } })).toBe(1);
    expect(await prisma.cvExtractionBatch.count({ where: { profileId: first.profile.id } })).toBe(2);
  });

  it('matching uses confirmed facts only: a freshly ingested CV with nothing confirmed ranks nobody', async () => {
    const agent = request.agent(app);
    await agent.post('/api/profile/resume').attach('file', fixturePdf, { filename: 'cv.pdf', contentType: 'application/pdf' }).expect(201);
    const matches = await agent.get('/api/matches?limit=50').expect(200);
    expect(matches.body.items).toHaveLength(0);
    expect(matches.body.total).toBe(0);
  });
});

describe('duplicate and conflict handling (C, D)', () => {
  it('bulk-persists a large CV and skips every fact when the same CV is uploaded again', async () => {
    const { sessionId } = await newWorkspace();
    const largeCv = `Interests: ${Array.from({ length: 40 }, (_, index) => `topic label ${String(index + 1).padStart(2, '0')}`).join(', ')}`;

    const first = await ingestResumeText(sessionId, largeCv);
    expect(first.batch.totalExtracted).toBe(40);
    expect(first.batch.addedCount).toBe(40);
    expect(first.batch.duplicatesSkipped).toBe(0);
    expect(first.batch.conflicts).toBe(0);
    expect(first.addedCount).toBe(40);
    expect(first.duplicatesSkipped).toBe(0);
    expect(first.conflictCount).toBe(0);
    expect(first.profile.facts).toHaveLength(40);
    expect(first.profile.facts.every((fact) => !fact.confirmed && fact.extractionBatchId === first.batch.id)).toBe(true);

    const second = await ingestResumeText(sessionId, largeCv);
    expect(second.batch.totalExtracted).toBe(40);
    expect(second.batch.addedCount).toBe(0);
    expect(second.batch.duplicatesSkipped).toBe(40);
    expect(second.batch.conflicts).toBe(0);
    expect(second.addedCount).toBe(0);
    expect(second.duplicatesSkipped).toBe(40);
    expect(second.conflictCount).toBe(0);
    expect(second.profile.facts).toHaveLength(40);
    expect(new Set(second.profile.facts.map((fact) => `${fact.kind}:${fact.normalizedLabel}`)).size).toBe(40);
  });

  it('re-uploading the same CV creates no duplicate confirmed or pending facts', async () => {
    const agent = request.agent(app);
    const first = await agent
      .post('/api/profile/resume')
      .attach('file', fixturePdf, { filename: 'cv.pdf', contentType: 'application/pdf' })
      .expect(201);
    expect(first.body.batch.id).toEqual(expect.any(String));
    expect(first.body.profile.facts.every((fact: { extractionBatchId: string }) => fact.extractionBatchId === first.body.batch.id)).toBe(true);
    const factCount = first.body.profile.facts.length;
    expect(factCount).toBeGreaterThan(0);

    const proposed = first.body.profile.facts.find((fact: { confirmed: boolean }) => !fact.confirmed);
    expect(proposed).toBeDefined();
    await agent.patch(`/api/profile/facts/${proposed.id}`).send({ confirmed: true }).expect(200);
    const refreshed = await agent.get('/api/profile').expect(200);
    expect(refreshed.body.facts.find((fact: { id: string }) => fact.id === proposed.id).confirmed).toBe(true);

    const again = await agent
      .post('/api/profile/resume')
      .attach('file', fixturePdf, { filename: 'cv.pdf', contentType: 'application/pdf' })
      .expect(201);
    expect(again.body.profile.id).toBe(first.body.profile.id);
    expect(again.body.profile.facts.find((fact: { id: string }) => fact.id === proposed.id).confirmed).toBe(true);
    expect(again.body.addedCount).toBe(0);
    expect(again.body.duplicatesSkipped).toBe(again.body.batch.totalExtracted);
    expect(again.body.profile.facts).toHaveLength(factCount);
  });

  it('CV2 conflict: the confirmed employer survives until the user explicitly confirms the replacement', async () => {
    const { sessionId } = await newWorkspace();
    const first = await ingestAndConfirmAll(sessionId, CV1);
    const acme = first.profile.facts.find((fact) => fact.label.includes('Acme'));
    expect(acme).toBeDefined();

    const second = await ingestResumeText(sessionId, CV2);
    const globex = second.profile.facts.find((fact) => fact.label.includes('Globex'));
    expect(globex?.confirmed).toBe(false);
    expect(globex?.conflictsWithFactId).toBe(acme?.id);

    const target = findConflictTarget(
      { kind: 'experience', label: 'Frontend Engineer Intern at Globex' },
      second.profile.facts.filter((fact) => fact.confirmed),
    );
    expect(target?.id).toBe(acme?.id);

    // Explicit resolution: confirm & replace.
    await updateFact(sessionId, globex!.id, { confirmed: true });
    const resolved = await findProfileBySession(sessionId);
    expect(resolved?.facts.some((fact) => fact.id === acme?.id)).toBe(false);
    expect(resolved?.facts.find((fact) => fact.id === globex!.id)).toMatchObject({ confirmed: true, conflictsWithFactId: null });

    // Confirm the two remaining new skills: 6 - 1 replaced + 3 new = 8 confirmed, all canonical-unique.
    for (const fact of resolved!.facts.filter((item) => !item.confirmed)) {
      await updateFact(sessionId, fact.id, { confirmed: true });
    }
    const final = await findProfileBySession(sessionId);
    const confirmed = final!.facts.filter((fact) => fact.confirmed);
    expect(confirmed).toHaveLength(8);
    const keys = confirmed.map((fact) => `${fact.kind}:${fact.normalizedLabel}`);
    expect(new Set(keys).size).toBe(8);
  });

  it('CV2 conflict rejected: deleting the proposal keeps the confirmed fact', async () => {
    const { sessionId } = await newWorkspace();
    const first = await ingestAndConfirmAll(sessionId, CV1);
    const acme = first.profile.facts.find((fact) => fact.label.includes('Acme'));

    const second = await ingestResumeText(sessionId, CV2);
    const globex = second.profile.facts.find((fact) => fact.label.includes('Globex'));
    await deleteFact(sessionId, globex!.id);

    const profile = await findProfileBySession(sessionId);
    expect(profile?.facts.find((fact) => fact.id === acme?.id)).toMatchObject({ confirmed: true });
    expect(profile?.facts.filter((fact) => fact.confirmed)).toHaveLength(6);
  });
});

describe('persistence across uploads (H) and isolation (F)', () => {
  it('drafts and outreach history survive another CV upload byte-for-byte', async () => {
    const agent = request.agent(app);
    await agent
      .post('/api/profile')
      .send({ headline: 'Backend developer', facts: [{ kind: 'skill', label: 'Python' }] })
      .expect(201);
    const founder = await prisma.founder.findFirstOrThrow();
    const draft = await agent.post('/api/drafts/generate').send({ founderId: founder.id }).expect(201);
    const edited = await agent
      .patch(`/api/drafts/${draft.body.id}`)
      .send({ subject: draft.body.subject, body: `${draft.body.body}\nEdited marker.` })
      .expect(200);
    await agent.patch(`/api/outreach/${founder.id}/state`).send({ state: 'contacted', note: 'keep-me' }).expect(200);

    await agent.post('/api/profile/resume').attach('file', fixturePdf, { filename: 'cv2.pdf', contentType: 'application/pdf' }).expect(201);

    const drafts = await agent.get('/api/drafts').expect(200);
    expect(drafts.body).toHaveLength(1);
    expect(drafts.body[0]).toMatchObject({ id: edited.body.id, subject: edited.body.subject, body: edited.body.body, version: edited.body.version });
    const events = await agent.get('/api/outreach/events').expect(200);
    expect(events.body.some((event: { note?: string }) => event.note === 'keep-me')).toBe(true);
  });

  it('CV uploads record sanitized filename metadata and expose batch history via the profile', async () => {
    const agent = request.agent(app);
    const created = await agent
      .post('/api/profile')
      .send({ headline: 'History tester', facts: [{ kind: 'skill', label: 'Python' }] })
      .expect(201);
    const founder = await prisma.founder.findFirstOrThrow();
    const draft = await agent.post('/api/drafts/generate').send({ founderId: founder.id }).expect(201);

    const first = await agent
      .post('/api/profile/resume')
      .attach('file', fixturePdf, { filename: 'Jane Doe CV.pdf', contentType: 'application/pdf' })
      .expect(201);
    expect(first.body.batch).toMatchObject({ fileName: 'Jane Doe CV.pdf', fileType: 'PDF' });
    expect(first.body.profile.id).toBe(created.body.id);

    const second = await agent
      .post('/api/profile/resume')
      .attach('file', fixturePdf, { filename: 'jane-cv-2026.pdf', contentType: 'application/pdf' })
      .expect(201);
    expect(second.body.profile.id).toBe(created.body.id);
    expect(second.body.addedCount).toBe(0);
    expect(second.body.duplicatesSkipped).toBe(second.body.batch.totalExtracted);

    const traversal = await agent
      .post('/api/profile/resume')
      .attach('file', fixturePdf, { filename: '../../evil.pdf', contentType: 'application/pdf' })
      .expect(201);
    expect(traversal.body.batch.fileName).toBe('evil.pdf');

    const profile = await agent.get('/api/profile').expect(200);
    expect(profile.body.extractionBatches).toHaveLength(3);
    expect(profile.body.extractionBatches.map((batch: { fileName: string }) => batch.fileName)).toEqual([
      'evil.pdf',
      'jane-cv-2026.pdf',
      'Jane Doe CV.pdf',
    ]);
    expect(profile.body.extractionBatches[0]).toMatchObject({ fileType: 'PDF', duplicatesSkipped: expect.any(Number) });

    // Confirmed fact and draft are untouched by every upload.
    expect(profile.body.facts.filter((fact: { confirmed: boolean }) => fact.confirmed)).toHaveLength(1);
    const drafts = await agent.get('/api/drafts').expect(200);
    expect(drafts.body.map((item: { id: string }) => item.id)).toEqual([draft.body.id]);
    const rows = await prisma.cvExtractionBatch.findMany({ where: { profileId: created.body.id }, orderBy: { createdAt: 'desc' } });
    expect(rows.map((row) => row.fileName)).toEqual(['evil.pdf', 'jane-cv-2026.pdf', 'Jane Doe CV.pdf']);
  });

  it('structured CV sections persist as proposed records, never feed matching, and manual structured edits work', async () => {
    const { sessionId, token } = await newWorkspace();
    const structured = `Education
B.Tech Computer Science | IIT Delhi | 2020 - 2024
Experience
Software Engineer at Acme Technologies | Jan 2023 - Present
Projects
Reachloom | React, TypeScript, PostgreSQL | https://github.com/jane/reachloom
Skills
TypeScript
Certifications
AWS Certified Cloud Practitioner by Amazon Web Services | 2024
Interests
fintech`;

    const ingested = await ingestResumeText(sessionId, structured);
    const byKind = (kind: string) => ingested.profile.facts.filter((fact) => fact.kind === kind);
    expect(ingested.profile.facts.every((fact) => !fact.confirmed)).toBe(true);
    expect(byKind('education')[0]).toMatchObject({ organization: 'IIT Delhi', startLabel: '2020', endLabel: '2024' });
    expect(byKind('experience')[0].label).toContain('Acme Technologies');
    expect(byKind('project')[0]).toMatchObject({ label: 'Reachloom', url: 'https://github.com/jane/reachloom' });
    expect(byKind('project')[0].technologies).toEqual(expect.arrayContaining(['React.js', 'TypeScript', 'PostgreSQL']));
    expect(byKind('certification')[0]).toMatchObject({ organization: 'Amazon Web Services', startLabel: '2024' });

    for (const fact of [...byKind('skill'), ...byKind('project'), ...byKind('certification')]) {
      await updateFact(sessionId, fact.id, { confirmed: true });
    }

    // Projects/certifications must not change matching: identical score and
    // reasons with and without the new-kind facts present.
    const founder = await prisma.founder.findFirstOrThrow({ include: { startup: { include: { source: true } }, source: true } });
    const confirmed = (await findProfileBySession(sessionId))!.facts.filter((fact) => fact.confirmed) as ProfileFact[];
    const matchingKinds = confirmed.filter((fact) => ['education', 'experience', 'skill', 'interest'].includes(fact.kind));
    const withNewKinds = scoreCandidate(confirmed, 'Pune', founder);
    const withoutNewKinds = scoreCandidate(matchingKinds, 'Pune', founder);
    expect(withNewKinds.score).toBe(withoutNewKinds.score);
    expect(withNewKinds.reasons.map((reason) => reason.label)).toEqual(withoutNewKinds.reasons.map((reason) => reason.label));

    // Re-ingesting the same CV duplicates nothing.
    const again = await ingestResumeText(sessionId, structured);
    expect(again.addedCount).toBe(0);
    expect(again.profile.id).toBe(ingested.profile.id);

    // Manual structured create + edit (including clearing a field) via HTTP.
    const agent = request.agent(app).set('Cookie', `reachloom_session=${token}`);
    const createdFact = await agent
      .post('/api/profile/facts')
      .send({ kind: 'project', label: 'Apollo', description: 'Realtime dashboard', technologies: ['React', 'WebSockets'], url: 'https://example.com/apollo' })
      .expect(201);
    expect(createdFact.body).toMatchObject({ kind: 'project', label: 'Apollo', description: 'Realtime dashboard', url: 'https://example.com/apollo' });
    expect(createdFact.body.technologies).toEqual(['React', 'WebSockets']);
    const edited = await agent.patch(`/api/profile/facts/${createdFact.body.id}`).send({ description: 'Updated dashboard', url: '' }).expect(200);
    expect(edited.body.description).toBe('Updated dashboard');
    expect(edited.body.url).toBeNull();
  });

  it('two workspaces cannot read or modify each other’s facts or drafts', async () => {
    const alice = request.agent(app);
    const bob = request.agent(app);
    const aliceProfile = await alice
      .post('/api/profile')
      .send({ headline: 'Alice', facts: [{ kind: 'skill', label: 'Python' }] })
      .expect(201);
    await bob
      .post('/api/profile')
      .send({ headline: 'Bob', facts: [{ kind: 'skill', label: 'Java' }] })
      .expect(201);
    const aliceFactId = aliceProfile.body.facts[0].id;

    await bob.patch(`/api/profile/facts/${aliceFactId}`).send({ label: 'Hijacked' }).expect(404);
    await bob.delete(`/api/profile/facts/${aliceFactId}`).expect(404);

    const bobProfile = await bob.get('/api/profile').expect(200);
    expect(bobProfile.body.facts.map((fact: { label: string }) => fact.label)).toEqual(['Java']);

    const founder = await prisma.founder.findFirstOrThrow();
    const aliceDraft = await alice.post('/api/drafts/generate').send({ founderId: founder.id }).expect(201);
    await bob.patch(`/api/drafts/${aliceDraft.body.id}`).send({ subject: 'x', body: 'y' }).expect(404);
    const aliceAfter = await alice.get('/api/profile').expect(200);
    expect(aliceAfter.body.facts).toHaveLength(1);
    expect(aliceAfter.body.facts[0].label).toBe('Python');
  });
});

describe('lost identity (G) and disabled reset (I)', () => {
  it('clearing cookies issues a new empty workspace; the old profile is neither shown nor migrated', async () => {
    const first = request.agent(app);
    const created = await first
      .post('/api/profile')
      .send({ headline: 'Original visitor', facts: [{ kind: 'skill', label: 'Python' }] })
      .expect(201);
    const originalRow = await prisma.userProfile.findUniqueOrThrow({ where: { id: created.body.id } });

    // A client with no cookie (storage cleared) gets a fresh workspace.
    const second = request.agent(app);
    await second.get('/api/profile').expect(404);
    const fresh = await second
      .post('/api/profile')
      .send({ headline: 'New visitor', facts: [{ kind: 'skill', label: 'Go' }] })
      .expect(201);
    expect(fresh.body.id).not.toBe(created.body.id);
    const freshRow = await prisma.userProfile.findUniqueOrThrow({ where: { id: fresh.body.id } });
    expect(freshRow.sessionId).not.toBe(originalRow.sessionId);
    // Old data was not deleted or copied across; it is simply unreachable.
    expect(await prisma.userProfile.findUnique({ where: { id: created.body.id } })).not.toBeNull();
    expect(await prisma.profileFact.count({ where: { profileId: created.body.id } })).toBe(1);
  });

  it('reset is disabled: every request is rejected and all records remain untouched', async () => {
    const alice = request.agent(app);
    const bob = request.agent(app);
    const aliceProfile = await alice
      .post('/api/profile')
      .send({ headline: 'Alice', facts: [{ kind: 'skill', label: 'Python' }] })
      .expect(201);
    await bob
      .post('/api/profile')
      .send({ headline: 'Bob', facts: [{ kind: 'skill', label: 'Java' }] })
      .expect(201);
    const founder = await prisma.founder.findFirstOrThrow();
    const alicesDraft = await alice.post('/api/drafts/generate').send({ founderId: founder.id }).expect(201);
    await alice.patch(`/api/outreach/${founder.id}/state`).send({ state: 'contacted', note: 'alice-note' }).expect(200);

    const countsBefore = {
      profiles: await prisma.userProfile.count({ where: { id: aliceProfile.body.id } }),
      facts: await prisma.profileFact.count({ where: { profileId: aliceProfile.body.id } }),
      drafts: await prisma.outreachDraft.count({ where: { profileId: aliceProfile.body.id } }),
      events: await prisma.outreachEvent.count({ where: { draftId: alicesDraft.body.id } }),
    };
    expect(countsBefore).toEqual({ profiles: 1, facts: 1, drafts: 1, events: 2 });

    // No body shape can trigger a reset: the endpoint is disabled (410 Gone).
    for (const body of [{ confirm: true }, {}, { confirm: false }]) {
      const res = await alice.post('/api/profile/reset').send(body).expect(410);
      expect(res.body.error.code).toBe('RESET_DISABLED');
    }
    await bob.post('/api/profile/reset').send({ confirm: true }).expect(410);

    // Alice's profile, facts, draft and events are all still there.
    const aliceAfter = await alice.get('/api/profile').expect(200);
    expect(aliceAfter.body.id).toBe(aliceProfile.body.id);
    expect(aliceAfter.body.facts).toHaveLength(1);
    const draftsAfter = await alice.get('/api/drafts').expect(200);
    expect(draftsAfter.body).toHaveLength(1);
    expect(draftsAfter.body[0].id).toBe(alicesDraft.body.id);
    expect(await prisma.userProfile.findUnique({ where: { id: aliceProfile.body.id } })).not.toBeNull();
    expect(await prisma.profileFact.count({ where: { profileId: aliceProfile.body.id } })).toBe(countsBefore.facts);
    expect(await prisma.outreachDraft.findUnique({ where: { id: alicesDraft.body.id } })).not.toBeNull();
    expect(await prisma.outreachEvent.count({ where: { draftId: alicesDraft.body.id } })).toBe(countsBefore.events);

    // Bob is untouched too.
    const bobAfter = await bob.get('/api/profile').expect(200);
    expect(bobAfter.body.headline).toBe('Bob');
  });
});
