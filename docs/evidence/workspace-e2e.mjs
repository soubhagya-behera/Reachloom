// Reachloom anonymous-workspace lifecycle E2E (manual, not part of `npm test`).
//
// Prerequisites (run from the repository root):
//   1. PostgreSQL running; scratch database migrated + seeded
//      (DATABASE_URL must point at reachloom_p0_scratch for this run —
//      never point it at a personal database)
//   2. Backend running on http://localhost:4000
//   3. Frontend dev server running on http://localhost:5173
//   4. `playwright-core` installed (frontend devDependency) and a local Chrome/Edge browser.
//
// Usage: node docs/evidence/workspace-e2e.mjs
//        BROWSER_PATH=<path-to-chrome-or-edge> node docs/evidence/workspace-e2e.mjs
//
// Verifies in a real browser: first-visit workspace creation, CV upload and
// fact confirmation, persistence across refresh/second tab, duplicate-free
// re-upload, draft survival across uploads, disabled-reset rejection, and
// the honest lost-workspace notice after cookies are cleared.
// Screenshots go to the gitignored .tmp/workspace-e2e/ directory.

import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const require = createRequire(resolve('frontend/package.json'));
const { chromium } = require('playwright-core');

const BASE = process.env.UI_BASE ?? 'http://localhost:5173';
const FIXTURE = resolve('backend/tests/fixtures/resume-valid.pdf');
const SHOTS = resolve('.tmp/workspace-e2e');
mkdirSync(SHOTS, { recursive: true });

const steps = [];
const step = (name, detail = {}) => steps.push({ name, ...detail });
const check = (name, condition, detail = {}) => {
  step(name, { pass: Boolean(condition), ...detail });
  if (!condition) throw new Error(`FAILED: ${name} ${JSON.stringify(detail)}`);
};

const browser = await chromium.launch({
  ...(process.env.BROWSER_PATH ? { executablePath: process.env.BROWSER_PATH } : { channel: 'chrome' }),
  headless: true,
});
const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await context.newPage();
const consoleErrors = [];
page.on('pageerror', (err) => consoleErrors.push(err.message));

const shot = async (name) => {
  await page.screenshot({ path: `${SHOTS}/${name}.png`, fullPage: true });
  step(`screenshot:${name}`);
};

const api = async (path, init = {}) =>
  page.evaluate(
    async ([p, i]) => {
      const res = await fetch(p, { credentials: 'include', headers: { 'content-type': 'application/json' }, ...i });
      const body = await res.json().catch(() => null);
      return { status: res.status, body };
    },
    [path, init],
  );

const HEADLINE = 'Workspace lifecycle tester headline';

try {
  // 1. First visit: empty profile, no lost-workspace notice.
  await page.goto(`${BASE}/profile`, { waitUntil: 'networkidle' });
  await page.getByText(/No education yet/i).waitFor({ timeout: 15000 });
  check('first_visit_empty_no_lost_notice', (await page.getByText(/find your previous Reachloom profile/i).count()) === 0);

  // 2. Save personal information (creates the single profile).
  await page.getByLabel(/Full name/).fill('Workspace Tester');
  await page.getByLabel('Professional headline').fill(HEADLINE);
  await page.getByLabel('Location').fill('Bengaluru');
  await page.getByRole('button', { name: 'Save changes' }).click();
  await page.getByText('Profile saved.').waitFor({ timeout: 15000 });
  step('manual_profile_saved');
  const afterSave = await api('/api/profile');
  check('workspace_cookie_set', (await context.cookies(BASE)).some((c) => c.name === 'reachloom_session' && c.httpOnly === true));
  const profileId = afterSave.body.id;

  // 3. Upload CV 1 and confirm a proposed fact.
  await page.locator('input[type="file"]').setInputFiles(FIXTURE);
  await page.getByRole('button', { name: 'Extract facts' }).click();
  await page.getByText(/new proposed facts? added for review/i).waitFor({ timeout: 20000 });
  step('cv1_uploaded');
  const pendingText = await page.getByText(/pending confirmation/).first().textContent();
  const pendingBefore = Number(pendingText?.match(/\d+/)?.[0] ?? '0');
  check('cv1_proposed_facts_present', pendingBefore > 0, { pendingBefore });
  await page.getByRole('button', { name: /^Confirm / }).first().click();
  await page.waitForTimeout(800);
  const afterCv1 = await api('/api/profile');
  check('same_profile_after_cv1', afterCv1.body.id === profileId);
  const confirmedLabels = afterCv1.body.facts.filter((f) => f.confirmed).map((f) => f.label);
  check('cv1_fact_confirmed', confirmedLabels.length >= 1, { confirmedLabels });
  await shot('01-cv1-confirmed');

  // 4. Refresh + second tab keep the same workspace/profile.
  await page.reload({ waitUntil: 'networkidle' });
  await page.getByLabel('Professional headline').waitFor({ timeout: 15000 });
  const headlineAfterReload = await page.getByLabel('Professional headline').inputValue();
  check('refresh_persists_profile', headlineAfterReload === HEADLINE, { headlineAfterReload });

  const tab2 = await context.newPage();
  await tab2.goto(`${BASE}/profile`, { waitUntil: 'networkidle' });
  const headlineTab2 = await tab2.getByLabel('Professional headline').inputValue().catch(() => '');
  check('second_tab_same_workspace', headlineTab2 === HEADLINE, { headlineTab2 });
  await tab2.close();

  // 5. Re-upload the same CV: no duplicates, same profile, confirmed kept.
  const factsBefore = (await api('/api/profile')).body.facts.length;
  await page.locator('input[type="file"]').setInputFiles(FIXTURE);
  await page.getByRole('button', { name: 'Extract facts' }).click();
  await page.getByText(/0 new proposed facts added for review/i).waitFor({ timeout: 20000 });
  step('cv2_same_file_no_new_facts');
  const afterCv2 = await api('/api/profile');
  check('reupload_same_profile_no_duplicates', afterCv2.body.id === profileId && afterCv2.body.facts.length === factsBefore, {
    before: factsBefore,
    after: afterCv2.body.facts.length,
  });
  check('confirmed_fact_survives_reupload', afterCv2.body.facts.some((f) => f.confirmed && confirmedLabels.includes(f.label)));

  // 6. Draft created via API in the same browser session survives another upload.
  const startups = await api('/api/startups?limit=5');
  const founderId = startups.body.items?.flatMap((s) => s.founders ?? [])[0]?.id;
  check('founder_available_for_draft', Boolean(founderId));
  const draftRes = await api('/api/drafts/generate', { method: 'POST', body: JSON.stringify({ founderId, tone: 'concise' }) });
  check('draft_created', draftRes.status === 201, { status: draftRes.status });
  const draftSubject = draftRes.body.subject;

  await page.goto(`${BASE}/profile`, { waitUntil: 'networkidle' });
  await page.getByLabel('Professional headline').waitFor({ timeout: 15000 });
  for (let attempt = 0; attempt < 3; attempt += 1) {
    await page.locator('input[type="file"]').setInputFiles(FIXTURE);
    const extracted = await page
      .getByRole('button', { name: 'Extract facts' })
      .waitFor({ timeout: 5000 })
      .then(() => true)
      .catch(() => false);
    if (extracted) break;
    if (attempt === 2) throw new Error('Extract facts button never appeared after file selection');
  }
  await page.getByRole('button', { name: 'Extract facts' }).click();
  await page.getByText(/0 new proposed facts added for review/i).waitFor({ timeout: 20000 });
  step('cv3_upload_completed_before_outreach_check');
  await page.goto(`${BASE}/outreach?draft=${draftRes.body.id}`, { waitUntil: 'networkidle' });
  await page.locator('#subject').waitFor({ timeout: 15000 });
  const subjectValue = await page.locator('#subject').inputValue();
  check('draft_survives_reupload', subjectValue === draftSubject, { subjectValue, draftSubject });
  await shot('02-draft-after-reupload');

  // 7. Reset is disabled (2026-12-06 forensic safeguard): no UI control
  // exists, the API rejects the request, and the profile survives untouched.
  await page.goto(`${BASE}/profile`, { waitUntil: 'networkidle' });
  await page.getByLabel('Professional headline').waitFor({ timeout: 15000 });
  check('no_reset_control_in_ui', (await page.getByRole('button', { name: /reset/i }).count()) === 0);
  const resetRes = await api('/api/profile/reset', { method: 'POST', body: JSON.stringify({ confirm: true }) });
  check('reset_endpoint_rejected', resetRes.status === 410);
  check('profile_survives_disabled_reset', (await api('/api/profile')).status === 200);
  await shot('03-reset-disabled');

  // 8. New profile, then clear cookies: honest lost-workspace notice, no fake recovery.
  await page.getByLabel('Professional headline').fill('Second life headline');
  await page.getByRole('button', { name: 'Save changes' }).click();
  await page.getByText('Profile saved.').waitFor({ timeout: 15000 });
  const secondProfile = await api('/api/profile');
  check('second_profile_saved', secondProfile.status === 200 && secondProfile.body.headline === 'Second life headline');

  await context.clearCookies();
  await page.reload({ waitUntil: 'networkidle' });
  await page.getByText(/find your previous Reachloom profile in this browser/i).waitFor({ timeout: 15000 });
  step('lost_workspace_notice_shown');
  const headlineAfterClear = await page.getByLabel('Professional headline').inputValue().catch(() => '<<missing>>');
  check('lost_workspace_not_recovered', headlineAfterClear === '' && (await api('/api/profile')).status === 404, { headlineAfterClear });
  await shot('04-lost-workspace-notice');

  console.log(JSON.stringify({ result: 'PASSED', steps: steps.length, consoleErrors, steps }, null, 2));
} catch (error) {
  console.log(JSON.stringify({ result: 'FAILED', error: String(error), consoleErrors, steps }, null, 2));
  process.exitCode = 1;
} finally {
  await browser.close();
}
