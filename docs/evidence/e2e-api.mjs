// Reachloom E2E API evidence generator (manual, not part of `npm test`).
//
// Prerequisites (run from the repository root):
//   1. PostgreSQL running with DATABASE_URL configured in backend/.env
//   2. `npm --prefix backend run prisma:migrate` and `npm --prefix backend run db:seed`
//   3. Backend running, e.g. deterministic: OLLAMA_ENABLED=false PORT=4000 node backend/dist/index.js
//      (build first with `npm --prefix backend run build`), or Ollama-enabled on port 4001.
//   4. A sample PDF whose text is suitable for extraction (never committed; path via env only).
//
// Usage:
//   RESUME_PATH=<path-to-sample.pdf> API_BASE=http://localhost:4000 E2E_MODE=DETERMINISTIC node docs/evidence/e2e-api.mjs
//   RESUME_PATH=<path-to-sample.pdf> API_BASE=http://localhost:4001 E2E_MODE=OLLAMA node docs/evidence/e2e-api.mjs
//
// Writes docs/evidence/E2E_API_<E2E_MODE>.md. Resume contents are never logged.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const API = process.env.API_BASE ?? 'http://localhost:4000';
const RESUME = process.env.RESUME_PATH;
if (!RESUME) {
  console.error('RESUME_PATH is required (path to a sample PDF; the file is read locally and never committed).');
  process.exit(1);
}
const evidence = { ranAt: new Date().toISOString(), api: API, steps: [], modes: [] };
const steps = (name, detail) => evidence.steps.push({ name, ...detail });

async function call(path, init = {}) {
  const response = await fetch(`${API}${path}`, {
    credentials: 'include',
    ...init,
    headers: { 'content-type': 'application/json', ...(init.headers ?? {}) },
  });
  const text = await response.text();
  let body = null;
  try { body = text ? JSON.parse(text) : null; } catch { body = { rawLength: text.length }; }
  if (!response.ok) throw new Error(`${path} -> ${response.status}: ${JSON.stringify(body).slice(0, 200)}`);
  return { status: response.status, body, setCookie: response.headers.get('set-cookie') };
}

const memory = new Map();
function cookieHeader() {
  return [...memory.entries()].map(([k, v]) => `${k}=${v}`).join('; ');
}
function remember(setCookie) {
  if (!setCookie) return;
  const pair = setCookie.split(';')[0];
  const [key, value] = pair.split('=');
  memory.set(key, value);
}

async function request(path, init = {}) {
  const result = await call(path, { ...init, headers: { ...(init.headers ?? {}), cookie: cookieHeader() } });
  remember(result.setCookie);
  return result;
}

try {
  const bytes = readFileSync(RESUME);
  const form = new FormData();
  form.append('file', new Blob([bytes], { type: 'application/pdf' }), 'candidate-resume.pdf');
  const uploadResponse = await fetch(`${API}/api/profile/resume`, {
    method: 'POST',
    headers: { cookie: cookieHeader() },
    body: form,
  });
  remember(uploadResponse.headers.get('set-cookie'));
  const upload = await uploadResponse.json();
  if (!uploadResponse.ok) throw new Error(`resume upload -> ${uploadResponse.status}: ${JSON.stringify(upload).slice(0, 200)}`);
  steps('upload_real_resume_pdf', {
    status: uploadResponse.status,
    fileBytes: bytes.length,
    proposedFactCount: upload.profile.facts.length,
    retainedFile: upload.retainedFile,
    piiLogged: false,
  });

  if (upload.profile.facts.length > 0) {
    const first = upload.profile.facts[0];
    const confirmed = await request(`/api/profile/facts/${first.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ confirmed: true }),
    });
    steps('confirm_fact', { status: confirmed.status, confirmed: confirmed.body.confirmed });
    if (upload.profile.facts.length > 1) {
      const second = upload.profile.facts[1];
      const edited = await request(`/api/profile/facts/${second.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ label: second.label, detail: 'Reviewed by user', confirmed: true }),
      });
      steps('edit_fact', { status: edited.status, hasDetail: Boolean(edited.body.detail) });
    }
  }

  const manual = await request('/api/profile', {
    method: 'POST',
    body: JSON.stringify({
      headline: 'Product engineer interested in consumer AI',
      location: 'Bengaluru',
      facts: [
        { kind: 'skill', label: 'React' },
        { kind: 'skill', label: 'TypeScript' },
        { kind: 'interest', label: 'consumer AI' },
        { kind: 'interest', label: 'early-stage' },
      ],
    }),
  });
  steps('create_profile', { status: manual.status, factCount: manual.body.facts.length });

  const startups = await request('/api/startups?limit=100');
  steps('discover', { status: startups.status, startupCount: startups.body.items.length, founderCount: startups.body.items.reduce((n, s) => n + s.founders.length, 0) });

  const matches = await request('/api/matches?limit=10');
  steps('rank', {
    status: matches.status,
    rankedCount: matches.body.items.length,
    topScore: matches.body.items[0]?.score,
    reasonsOnTop: matches.body.items[0]?.reasons?.length,
  });

  const founderId = startups.body.items[0].founders[0].id;
  const founder = await request(`/api/founders/${founderId}`);
  steps('founder_profile', { status: founder.status, hasExperienceField: 'experience' in founder.body, evidenceCount: founder.body.source ? 1 : 0 });

  const draft = await request('/api/drafts/generate', { method: 'POST', body: JSON.stringify({ founderId }) });
  evidence.modes.push(draft.body.mode);
  steps('generate_draft', { status: draft.status, mode: draft.body.mode, groundingCount: draft.body.grounding.length, bodyLength: draft.body.body.length });

  const extraFounders = startups.body.items.flatMap((s) => s.founders.map((f) => f.id)).filter((id) => id !== founderId).slice(0, 5);
  for (const extraId of extraFounders) {
    const extra = await request('/api/drafts/generate', { method: 'POST', body: JSON.stringify({ founderId: extraId }) });
    evidence.modes.push(extra.body.mode);
  }
  steps('generate_more_drafts', { attempts: extraFounders.length, modes: evidence.modes.join(',') });

  const editedDraft = await request(`/api/drafts/${draft.body.id}`, {
    method: 'PATCH',
    body: JSON.stringify({ subject: 'Re: consumer AI at your startup', body: `${draft.body.body}\n\nReviewed and edited by the user.` }),
  });
  steps('edit_draft', { status: editedDraft.status, version: editedDraft.body.version });

  const preview = await request(`/api/drafts/${draft.body.id}/test-send`, {
    method: 'POST',
    body: JSON.stringify({ to: 'owner@example.com' }),
  });
  steps('preview_test_send', { status: preview.status, sent: preview.body.sent, mode: preview.body.mode });

  const state = await request(`/api/outreach/${founderId}/state`, {
    method: 'PATCH',
    body: JSON.stringify({ state: 'contacted', note: 'Manually recorded for demo' }),
  });
  steps('record_outreach_state', { status: state.status, type: state.body.type });

  const events = await request('/api/outreach/events');
  steps('verify_timeline', { status: events.status, eventTypes: [...new Set(events.body.map((e) => e.type))] });
} catch (error) {
  evidence.error = error instanceof Error ? error.message : String(error);
  process.exitCode = 1;
} finally {
  mkdirSync('docs/evidence', { recursive: true });
  const lines = [
    '# E2E API evidence',
    '',
    `Generated: ${evidence.ranAt}`,
    '',
    `Mode observed: ${evidence.modes.join(', ') || 'none'}`,
    '',
    '| Step | Result |',
    '| --- | --- |',
    ...evidence.steps.map((step) => `| ${step.name} | ${JSON.stringify(Object.fromEntries(Object.entries(step).filter(([key]) => key !== 'name')))} |`),
  ];
  if (evidence.error) lines.push('', `ERROR: ${evidence.error}`);
  const mode = process.env.E2E_MODE ?? (API.includes('4001') ? 'OLLAMA' : 'DETERMINISTIC');
  writeFileSync(`docs/evidence/E2E_API_${mode}.md`, `${lines.join('\n')}\n`);
  console.log(`steps=${evidence.steps.length} modes=${evidence.modes.join(',')} error=${evidence.error ?? 'none'}`);
}
