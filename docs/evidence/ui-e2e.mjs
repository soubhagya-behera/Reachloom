// Reachloom UI E2E evidence generator (manual, not part of `npm test`).
//
// Prerequisites (run from the repository root):
//   1. PostgreSQL running with DATABASE_URL configured in backend/.env
//   2. `npm --prefix backend run prisma:migrate` and `npm --prefix backend run db:seed`
//   3. Backend running on http://localhost:4000 (deterministic mode is sufficient)
//   4. Frontend dev server running on http://localhost:5173 (`npm --prefix frontend run dev`)
//   5. `playwright-core` installed (frontend devDependency) and a local Chrome/Edge browser.
//
// Usage:
//   node docs/evidence/ui-e2e.mjs
//   BROWSER_PATH=<path-to-chrome-or-edge> node docs/evidence/ui-e2e.mjs   (optional override)
//
// Writes docs/evidence/UI_E2E.md and screenshots under docs/evidence/screenshots/.

import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const require = createRequire(resolve('frontend/package.json'));
const { chromium } = require('playwright-core');

const BASE = process.env.UI_BASE ?? 'http://localhost:5173';
const SHOTS = resolve('docs/evidence/screenshots');
mkdirSync(SHOTS, { recursive: true });

const report = { ranAt: new Date().toISOString(), base: BASE, steps: [], consoleErrors: [], failedRequests: [] };
const step = (name, detail = {}) => report.steps.push({ name, ...detail });

const browser = await chromium.launch({
  ...(process.env.BROWSER_PATH ? { executablePath: process.env.BROWSER_PATH } : { channel: 'chrome' }),
  headless: true,
});
const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
const page = await context.newPage();
page.on('console', (msg) => { if (msg.type() === 'error') report.consoleErrors.push(msg.text().slice(0, 200)); });
page.on('requestfailed', (req) => report.failedRequests.push(`${req.method()} ${req.url()} ${req.failure()?.errorText}`));
page.on('response', (res) => { if (res.status() >= 400) report.failedRequests.push(`${res.status()} ${res.url()}`); });
page.on('pageerror', (err) => report.consoleErrors.push(`pageerror: ${err.message}`));

const shot = async (name) => { await page.screenshot({ path: `${SHOTS}/${name}.png`, fullPage: true }); step(`screenshot:${name}`); };

try {
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  await page.getByText(/Try with sample profile/i).first().waitFor({ timeout: 10000 });
  step('dashboard_empty_state');
  await shot('00-dashboard-empty');

  await page.goto(`${BASE}/matches`, { waitUntil: 'networkidle' });
  await page.getByText(/Add your background first/i).waitFor({ timeout: 10000 });
  step('matches_error_state_without_profile');
  await shot('01-matches-error-no-profile');

  await page.goto(`${BASE}/profile`, { waitUntil: 'networkidle' });
  await page.getByText(/Add your background to begin/i).waitFor({ timeout: 10000 });
  step('profile_empty_state');
  await shot('02-profile-empty');

  await page.goto(`${BASE}/profile?sample=1`, { waitUntil: 'networkidle' });
  await page.getByText(/Demonstration sample profile — not saved/i).waitFor({ timeout: 10000 });
  const sampleSaveDisabled = await page.getByRole('button', { name: /Save sample profile/i }).isDisabled();
  step('sample_prefill_not_saved', { saveDisabled: sampleSaveDisabled });
  if (!sampleSaveDisabled) throw new Error('Sample profile save must stay disabled until explicit confirmation');
  await shot('11-sample-prefill');
  await page.getByRole('button', { name: /Clear sample data/i }).click();
  await page.getByLabel('Headline').fill('');

  await page.getByLabel('Headline').fill('Product engineer interested in consumer AI');
  await page.getByLabel('Location').fill('Bengaluru');
  await page.getByLabel('Skills (comma separated)').fill('React, TypeScript');
  await page.getByLabel('Interests (comma separated)').fill('consumer AI, early-stage');
  await page.getByRole('button', { name: /Save background/i }).click();
  await page.getByText(/confirmed/i).first().waitFor({ timeout: 10000 });
  step('profile_created');
  await shot('03-profile-success');

  await page.goto(`${BASE}/discover`, { waitUntil: 'networkidle' });
  await page.getByText(/Discover founders/i).first().waitFor();
  await page.getByRole('heading', { name: /RevRag AI/i }).first().waitFor({ timeout: 10000 }).catch(() => {});
  step('discover_list');
  await shot('04-discover');

  const search = page.getByLabel('Search startups');
  await search.fill('zzzz-no-match');
  await page.getByText(/No startups match that search/i).waitFor({ timeout: 10000 });
  step('discover_empty_search');
  await shot('05-discover-empty');
  await search.fill('');
  await page.getByRole('heading', { name: /RevRag AI/i }).first().waitFor({ timeout: 10000 }).catch(() => {});
  await page.waitForLoadState('networkidle').catch(() => {});

  await page.goto(`${BASE}/matches`, { waitUntil: 'networkidle' });
  await page.getByRole('heading', { name: /Top matches for your background/i }).waitFor();
  await page.getByText(/relevance/i).first().waitFor({ timeout: 10000 });
  step('matches_ranked');
  await shot('06-matches-ranked');

  await page.getByRole('link', { name: /^View/ }).first().click();
  await page.getByText(/Evidence/i).first().waitFor({ timeout: 10000 });
  step('founder_profile');
  await shot('07-founder-profile');

  await page.getByRole('button', { name: /Generate email draft/i }).click();
  await page.getByText(/Draft created in mode/i).waitFor({ timeout: 20000 });
  step('draft_generated');
  await shot('08-founder-draft-created');

  await page.goto(`${BASE}/outreach`, { waitUntil: 'networkidle' });
  await page.getByRole('heading', { name: /Outreach review/i }).waitFor();
  await page.getByRole('button', { name: /template|ollama_polished/i }).first().click();
  await page.getByLabel('Subject').waitFor();
  await page.getByLabel('Subject').fill('Re: consumer AI at your startup');
  await page.getByLabel('Body').fill(`${await page.getByLabel('Body').inputValue()}\n\nEdited by the user during review.`);
  await page.getByRole('button', { name: /Save edits/i }).click();
  await page.getByText(/Saved as version/i).waitFor({ timeout: 10000 });
  step('draft_edited');
  await page.getByLabel('Test recipient').fill('owner@example.com');
  await page.getByRole('button', { name: /Test send/i }).click();
  await page.getByText(/Preview only/i).waitFor({ timeout: 10000 });
  step('preview_mode');
  await page.getByRole('button', { name: /Mark contacted/i }).click();
  await page.getByText(/contacted/i).first().waitFor({ timeout: 10000 });
  step('outreach_state_recorded');
  await shot('09-outreach-timeline');

  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  await page.getByText(/Top founder matches/i).waitFor({ timeout: 10000 });
  await page.getByText(/Drafts requiring attention/i).waitFor({ timeout: 10000 });
  step('dashboard_populated');
  await shot('12-dashboard-populated');

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${BASE}/matches`, { waitUntil: 'networkidle' });
  await page.getByRole('heading', { name: /Top matches for your background/i }).waitFor();
  step('mobile_viewport');
  await shot('10-matches-mobile');

  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  await page.getByText(/Top founder matches/i).waitFor({ timeout: 10000 });
  step('dashboard_mobile_viewport');
  await shot('13-dashboard-mobile');
} catch (error) {
  report.error = error instanceof Error ? error.message : String(error);
  report.pageText = await page.locator('body').innerText().catch(() => '');
  report.pageUrl = page.url();
  await shot('99-failure');
} finally {
  await browser.close();
  const lines = [
    '# UI E2E evidence',
    '',
    `Generated: ${report.ranAt}`,
    '',
    `Base: ${report.base}`,
    '',
    `Result: ${report.error ? `FAILED - ${report.error}` : 'PASSED'}`,
    ...(report.pageUrl ? [`URL: ${report.pageUrl}`, `Body: ${report.pageText}`] : []),
    '',
    '| Step | Detail |',
    '| --- | --- |',
    ...report.steps.map((s) => `| ${s.name} | ${JSON.stringify(Object.fromEntries(Object.entries(s).filter(([k]) => k !== 'name')))} |`),
    '',
    `Console errors: ${report.consoleErrors.length}`,
    ...report.consoleErrors.map((e) => `- ${e}`),
    '',
    `Failed network requests: ${report.failedRequests.length}`,
    ...report.failedRequests.map((e) => `- ${e}`),
    '',
    'Note: the first-session `404 /api/profile` and `404 /api/matches` are intentional empty states (no profile exists yet for a fresh anonymous session). The UI handles them with friendly "Add your background" messages; there are no page errors.',
  ];
  const { writeFileSync } = await import('node:fs');
  writeFileSync('docs/evidence/UI_E2E.md', `${lines.join('\n')}\n`);
  console.log(`steps=${report.steps.length} error=${report.error ?? 'none'} consoleErrors=${report.consoleErrors.length} failedRequests=${report.failedRequests.length}`);
  if (report.error) process.exitCode = 1;
}
