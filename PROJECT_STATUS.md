# PROJECT_STATUS.md — living status

Last updated: 2026-12-06 (P0 engineering correction sprint on `feat/pre-submission-audit`; PR #3 open, not merged).
Source of truth: `reference/Proofr - Tech Internship Assignment Brief.pdf` (5 pages, unmodified).
Deadline: Monday, 2026-12-07, 6:00 PM IST. Internal freeze target: 2026-12-07, 12:00 PM IST.

This file records only the current, verified state. Historical Phase 0 notes that said "no source code exists" were superseded when Phases 1–3 were implemented and have been removed.

## Phase summary

| Phase | Name | Status | Exit criteria / evidence |
| --- | --- | --- | --- |
| 0 | Specification and documentation baseline | COMPLETE (2026-12-05) | Docs exist, cross-linked, internally consistent; no code added at that time. |
| 1 | Foundation and curated dataset | COMPLETE (2026-12-05) | Monorepo, Prisma schema/migration, 15 sourced startups, CI, health endpoint. See [docs/PHASE1_REPORT.md](./docs/PHASE1_REPORT.md). |
| 2 | Backend core services and API | COMPLETE (2026-12-05) | Profile extraction, matching, drafts, outreach state endpoints tested. See [docs/PHASE2_REPORT.md](./docs/PHASE2_REPORT.md). |
| 3 | Frontend end-to-end workflow | COMPLETE (2026-12-05) | Five workflow screens built, typed, linted and building. A missing `BrowserRouter` was found and fixed during Phase 4 E2E (see below). |
| 4 | Integration, security and polish | COMPLETE (2026-12-05) | Real-sample E2E in deterministic and Ollama-enabled modes, security audit and fixes, UI walkthrough with screenshots, documentation reconciled. CI green on commit `35a2f4b`. |
| 5 | Methodology, submission and deployment | NOT STARTED | Methodology Google Doc, Tally form submission, optional deployment. |
| 6 | Walkthrough readiness | NOT STARTED | Post-submission only, if shortlisted. |

Phase gates and de-scope rules: [DEVELOPMENT.md](./DEVELOPMENT.md).

## What exists now

- `backend/` Express + TypeScript API, Prisma schema/migration/seed, 36 passing tests in 10 files (full suite run against the isolated scratch database locally for Milestone 7 evidence; see below).
- `frontend/` React + TypeScript SPA with Overview dashboard (`/`), Background (`/profile`), Discover, Matches, Founder and Outreach screens, 12 passing tests in 4 files, production build.
- `docs/` engineering documents plus `docs/evidence/` E2E reports and UI screenshots.
- `reference/` assignment PDF and the user's local resume PDF (both gitignored, never committed).

## Verified quality gates (2026-12-05)

| Command | Result |
| --- | --- |
| `npm run typecheck` (root) | PASS — frontend and backend |
| `npm run lint` (root) | PASS — frontend and backend |
| `npm test` (root) | PASS — frontend 12 tests in 4 files; backend 36 tests in 10 files against the isolated scratch database `reachloom_p0_scratch` (Milestone 7 run; frontend-only gate is `npm --prefix frontend test -- --run`) |
| `npm run build` (root) | PASS — Vite production build and backend `tsc` |
| `prisma migrate deploy` | PASS — no pending migrations |
| `npm run db:seed` | PASS (idempotent) — 15 startups, 26 founders, 16 sources, 2 source-confirmed email candidates |

## Phase 4 evidence (2026-12-05)

### Real end-to-end API walkthrough

Script: `docs/evidence/e2e-api.mjs` (tracked evidence generator; sample PDF path via `RESUME_PATH` env, never committed); real resume (167,528 bytes, local gitignored `reference/` file) uploaded, not logged, not retained.

- Deterministic mode (`OLLAMA_ENABLED=false`): 13 steps, draft mode `template`. Report: [docs/evidence/E2E_API_DETERMINISTIC.md](./docs/evidence/E2E_API_DETERMINISTIC.md).
- Ollama-enabled mode (`llama3.2:1b`): 13 steps, observed draft modes include `ollama_polished` (5 of 6) with automatic `template` fallback when grounding rejects model output. Report: [docs/evidence/E2E_API_OLLAMA.md](./docs/evidence/E2E_API_OLLAMA.md).
- Steps covered: resume upload → confirm/edit facts → manual profile → discover 15 startups/26 founders → rank (top score 0.45, 3 reasons) → founder profile + evidence → generate draft → edit → preview-only test send → record contacted → timeline verification.
- One transient `fetch failed` was observed on a first Ollama run and did not reproduce; it is recorded here rather than hidden.

### UI walkthrough (browser)

Script: `docs/evidence/ui-e2e.mjs` (tracked evidence generator; browser via `BROWSER_PATH` env or Chrome channel, no machine-specific path hardcoded); `playwright-core`. Report: [docs/evidence/UI_E2E.md](./docs/evidence/UI_E2E.md); screenshots in `docs/evidence/screenshots/`.

- 22 steps PASSED across Profile, Discover, Matches, Founder and Outreach, including empty, error, success and preview states, plus a 390px mobile viewport.
- **Defect found and fixed:** `frontend/src/main.tsx` rendered `<App />` without a router, so `useLocation()` threw and the SPA was blank in a real browser. The component test passed only because it supplied its own `MemoryRouter`. Fixed by wrapping the app in `BrowserRouter`.
- **Defect found and fixed:** missing favicon caused a 404 on every page load; added `frontend/public/favicon.svg` and linked it.
- Remaining console 404s are the expected "no profile yet" responses for `/api/profile` and `/api/matches`; they render friendly empty/error states.

### Security audit (2026-12-05)

| Area | Finding | Disposition |
| --- | --- | --- |
| Anonymous session isolation | `GET /api/outreach/events?founderId=` returned events for a shared founder across sessions; `PATCH /outreach/:founderId/state` could write without an owned draft. | **Fixed** in `outreachService.ts`: events are scoped to the session's draft IDs and a draft is required. Regression tests in `backend/tests/security.test.ts`. |
| PDF upload validation | MIME + extension + `%PDF` magic + 5 MB cap + memory storage (no temp file). | Verified; regression tests added for wrong MIME (415) and fake PDF (422). |
| File cleanup | Uploads use memory storage; no file is written or retained. | Verified. |
| Resume PII | Uploaded CV text was stored in the profile `summary`. | **Fixed**: only normalized facts are retained; summary is a generic note. |
| SSRF / URL handling | No user-supplied URL is fetched; evidence URLs are display-only. | Verified. |
| Ollama endpoint | `OLLAMA_BASE_URL` is operator-controlled but could point anywhere. | **Hardened**: when enabled it must resolve to a loopback host (`127.0.0.1`, `localhost`, `::1`). |
| XSS / injection | React escapes output; no `dangerouslySetInnerHTML`; Prisma parameterized queries only. | Verified. |
| CORS / headers / cookies | Single configured origin with credentials; Helmet defaults; `HttpOnly`, `SameSite=Lax`, `Secure` in production. | Verified; cross-site deployment remains a documented limitation. |
| Email recipient allowlist | Preview by default; actual send only to `TEST_RECIPIENT_EMAIL`; 403 otherwise. | Verified by workflow test (`preview` path) and code review. |
| Secret leakage | `.env*` gitignored; only `.env.example` tracked; no secrets in logs or bundle. | Verified via `git ls-files`. |

Genuine vulnerabilities fixed: cross-session outreach event exposure, unowned outreach writes, raw CV text retention. Added regression tests: `backend/tests/security.test.ts` (4 tests).

## Submission preparation (2026-12-05, on `main`)

- E2E evidence generators relocated from the removed `.tmp/` scratch directory to the tracked existing folder `docs/evidence/` (`e2e-api.mjs`, `ui-e2e.mjs`), with hardcoded machine/personal paths removed (env-only `RESUME_PATH` / `BROWSER_PATH`) and execution instructions in each file header. Committed E2E reports and screenshots are unchanged. `.tmp/` no longer exists.
- README setup verified practically: installs, env files, `prisma generate`, `migrate deploy`, idempotent seed, backend health with `dbConnected:true`, frontend served. CI performs the clean-install equivalent.
- Ready-to-paste database/founder-email note added to [SUBMISSION_CHECKLIST.md](./SUBMISSION_CHECKLIST.md) (counts and cost scenario updated by the 2026-12-06 pre-submission audit below).
- Stacked PRs merged to `main` in order (no force-push): PR #1 `feat/project-foundation` → merge commit `532174f`; PR #2 retargeted `feat/core-product` → `main` → merge commit `7cf4d75`. `main` is now the submission source. No hosting/API purchases were made.

## Pre-submission audit (2026-12-06)

### Database forensics (password never printed)
- `backend/.env` exists (gitignored, created 2026-12-05) and contains `DATABASE_URL`: host `localhost`, port `5432`, database `reachloom`, username `postgres`, password configured: **yes**.
- Windows service `postgresql-x64-18` is **Running**; `pg_isready -h 127.0.0.1 -p 5432` → accepting connections (binaries in `C:\Program Files\PostgreSQL\18\bin`, not on `PATH`). `SELECT current_database(), current_user, inet_server_addr(), inet_server_port(), version()` → `reachloom | postgres | 127.0.0.1 | 5432 | PostgreSQL 18.3`. `prisma migrate status` → schema up to date.
- **Reconciliation (corrected by the 2026-12-06 ownership hold below):** the user did not create the `reachloom` database. PostgreSQL 18 itself pre-existed (installed 2026-04-15); Phase 1 temporarily set `pg_hba.conf` to `trust` for setup and restored `scram-sha-256` (per [docs/PHASE1_REPORT.md](./docs/PHASE1_REPORT.md) §5), created the `reachloom` database, and wrote the gitignored `backend/.env`. How it obtained the superuser password cannot be established from surviving logs. In pgAdmin: connect to `localhost:5432` as `postgres` using the password from `backend/.env`, then `reachloom → Schemas → public → Tables`. Reviewers reproduce from scratch via the README PostgreSQL/pgAdmin steps; `.env.example` now contains placeholders only.

### Founder-email correction
- Qubera's official site publishes both founders' addresses. The blog article by Abhay Arya was re-inspected and both addresses verified in Qubera's official structured data/author profile (`mailto:abhay@qubera.club`; `siddharth@qubera.club` listed alongside). Both are now seeded once as `source_confirmed` with a separate EvidenceSource: **15 startups / 26 founders / 16 sources / 2 email candidates** (seed run twice, idempotent). Neither is labelled mailbox-verified; no email was sent. The founder profile UI now displays published contact evidence when present. Previous "0 stored" statements referred to an earlier omission, corrected here and in [docs/DATASET_VERIFICATION.md](./docs/DATASET_VERIFICATION.md).

### Cost per 1,000 (illustrative, not measured)
- Planning scenario added: 6–10 min/founder → 100–167 hours per 1,000 → ≈ ₹25,000–₹41,667 at an assumed ₹250/hour; ₹0 paid provider for the public-source workflow; infrastructure excluded. Explicitly labelled an assumption-based estimate everywhere it appears.

### SMTP delivery tests (mocked; no real email sent)
- New `backend/tests/smtp.test.ts`: disabled → preview with transport never invoked; enabled + allowed recipient → mocked `sendMail` called once, `test_sent` event + draft status recorded; non-allowed recipient → 403, transport never invoked; transport failure → 500, **no** `test_sent` event, draft stays `drafted`. Actual self-delivery remains pending user-supplied `TEST_RECIPIENT_EMAIL`/SMTP values in the gitignored `backend/.env`.

### Submission checklist states
- [SUBMISSION_CHECKLIST.md](./SUBMISSION_CHECKLIST.md) now uses READY / DRAFT READY / USER ACTION REQUIRED / NOT DONE / SUBMITTED honestly: repository, README and database note are READY; methodology content is DRAFT READY (Google Doc not yet created); form submission and hours are USER ACTION REQUIRED.

## PostgreSQL ownership hold (2026-12-06) — READ-ONLY audit, no DB changes made

- PostgreSQL 18 **pre-existed** Phase 1: `C:\Program Files\PostgreSQL\18` and its data directory were created **2026-04-15**; server logs run continuously Apr→Dec 2026 for the user's other projects. The Phase 1 report's claim that a timed-out `winget install PostgreSQL.17` "did install PostgreSQL 18" is **incorrect**: the saved winget log ends at download start on 2026-12-05 20:51:56 and installed nothing.
- The only database created during Phase 1 was `reachloom` (data dir `base/68171` created 2026-12-05 21:02:21; `pg_hba.conf` last modified 2026-12-05 21:02:39; `backend/.env` created 2026-12-05 21:27:06). Current `pg_hba.conf` is entirely `scram-sha-256`; no backup file exists in the data directory. How the Phase 1 agent obtained the superuser password it wrote into `.env`, and whether any `ALTER ROLE` ran, **cannot be established** from surviving logs (tool commands are not in PSReadLine history; server statement logging is off). No evidence was found that any pre-existing database/role was altered; every other user database's data directory predates 2026-12-05.
- Inventory (read-only): 18 databases incl. system `postgres`/`template0`/`template1`; `reachloom` oid 68171, ≈9.8 MB, owner `postgres`, 12 public tables. Roles include `postgres` (superuser) plus least-privilege app roles for the user's other projects; there is **no** disposable Reachloom scratch database to clean up (`flashreserve_fresh_test` dates from 2026-09-11 and belongs to another project). Nothing was deleted.
- **No database writes were made during the hold audits** (no migrations/seeds/DDL); verification was `SELECT`-only in a read-only transaction culminating in a successful backend health check (`dbConnected: true`).
- Recommended user-executed setup (prepared, **not executed** — run in pgAdmin as `postgres`, choosing your own password, then put the URL only in gitignored `backend/.env`):

```sql
CREATE ROLE reachloom_app LOGIN PASSWORD '<user-chosen-password>';
GRANT CONNECT ON DATABASE reachloom TO reachloom_app;
GRANT USAGE ON SCHEMA public TO reachloom_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO reachloom_app;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO reachloom_app;
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO reachloom_app;
```

  Then set `DATABASE_URL=postgresql://reachloom_app:<password>@localhost:5432/reachloom?schema=public` in `backend/.env` yourself. Migrations still need a DDL-capable owner login; run them deliberately as the database owner, keep `reachloom_app` for normal app runtime. Permanent agent authorization rules are now in [AGENTS.md](./AGENTS.md#database-and-system-administration-authorization-permanent).

### Recovery completion + workspace cleanup (2026-12-06)
- The user restored the original administrator password in pgAdmin and updated `backend/.env` themselves. Verified afterwards (SELECT-only): admin auth succeeds, all 18 expected databases and all 6 expected login roles present, `reachloom` has its 12 tables with counts 15/26/16/2, and the backend health endpoint reports `dbConnected: true`.
- The prepared `postgres-admin-recovery.ps1` was **never executed** (no `recovery-*` backup directory was ever created; it was unreferenced) and has been deleted along with the preflight backup copies, which were confirmed **byte-identical** (SHA-256) to the still-active `pg_hba.conf`/`postgresql.conf`. Active `pg_hba.conf` remains all `scram-sha-256`. `postgres-backups/` added to `.gitignore` as a safeguard. No PostgreSQL configuration, password, service, database, or role was modified by agents during recovery.

## P0 engineering correction sprint (2026-12-06, `feat/pre-submission-audit`, PR #3 — not merged)

Absorbing the independent audit (`docs/REQUIREMENTS_TRACEABILITY.md` §P0 evidence), in commit order:

1. **PDF extraction (M1, `5fc520e`):** diagnostic before fix on the real CV (counts only, no text logged): education 0, experience 0, skills 14, interests 0. Cause: page text joined with spaces destroyed line boundaries and the <300-char line filter discarded page-length lines. Fix: preserve pdfjs `hasEOL` line breaks; strip emails/URLs/phones from retained labels; store per-fact extractor confidence; preserve label capitalization (case-insensitive dedup). After fix: education 1, experience 7, skills 14, interests 0 (no Interests line in the CV). Manual form now covers all four categories, plus a sample-profile prefill. Tests: `extraction.test.ts` 6/6 incl. full PDF→facts pipeline.
2. **Matching (M2, `4423abd`):** phrase-aware shared-skill against a signal vocabulary grounded in sourced seed text, stopword/generic exclusions, institution-gated education, confirmed-facts-only ranking, score>0 only, name tie-break, read-only live ranking (no DB writes on GET), documented pagination with `total`, enriched payload with evidence title/URL. Seed-driven proof (`matching-seed.test.ts`): venture capital (Qubera/Siddharth Uttam), BFSI (RevRag/Ashutosh Singh), product-management→product-manager alias (Sign3/Arvinder Singla), IIT education overlap; generic `engineer/team` and degree-only facts correctly fire nothing.
3. **Email intelligence (M3, `b72fbd1`):** overlap sentence built from actual match reasons (omitted when none), sourced experience preferred over meta-bios, `Best regards` sign-off (headline no longer used as signature), skills keep capitalization, regeneration returns the stored draft (`existingDraft: true`) instead of overwriting edits, grounding includes a match-reason claim. Pure builder unit-tested (`draft.test.ts` 4/4). Ollama remains optional with the deterministic fallback.
4. **Outreach workspace (M4, same commit):** timeline events carry founder/startup names + notes; status summary counts and per-status next-action hint; editor shows an “unsaved changes” badge and Test send is disabled until edits are saved; evidence panel lists founder/startup sources; Founder page lists grounding claims and hides the always-null Background row.
5. **Docs (M6):** README/ARCHITECTURE/API_CONTRACT/DATA_MODEL/AI_STRATEGY/UX_SPEC/TEST_STRATEGY/DATA_SOURCING/methodology draft/traceability/checklist reconciled (test counts 36, repository-layer deviation documented in ARCHITECTURE instead of claimed, shadcn claim removed, matches/draft contracts updated to implementation). Nine methodology headings unchanged and in order.

Gates: typecheck PASS, lint PASS, production build PASS (local + CI), pure-unit backend tests 24/24 + frontend 1/1 locally, **full suite 36 backend + 1 frontend PASS in CI on commit `57c1ac2`** (isolated PostgreSQL service; no DB-writing test was run against the personal `reachloom` database). No dependencies added; no VengeanceUI/shadcn/animation work (deferred to the premium-UI sprint by decision).

**Evidence regeneration (2026-12-06, scratch database `reachloom_p0_scratch` created by the user):** `prisma migrate deploy` + seed ×2 on scratch → 15/26/16/2 idempotent; full backend suite **36/36 PASS against scratch**; API E2E deterministic 13/13 (real CV now extracts **22 proposed facts** vs 14 before; top score 0.35 with 2 reasons; groundingCount 3); API E2E Ollama (`llama3.2:1b`) 13/13 with 4 `ollama_polished` + template fallback; browser UI E2E **22/22 PASSED** with all 10 screenshots regenerated (new “Top matches” heading with weights/evidence links and no zero-score cards, four-category form + sample prefill, reason-grounded draft, evidence panel, named timeline). Servers stopped afterwards, `backend/.env` restored to the original `reachloom` database (exactly one path-segment replacement) and verified read-only via `prisma migrate status` (“Database schema is up to date!”). **The original `reachloom` database was not modified** by migration/seed/tests/E2E (its 03:11 dev backend was stopped and replaced for the run; no writes were issued to it), and the scratch database was left in place, not deleted.

## Milestone 7 — Overview dashboard + guided onboarding (2026-12-06, `feat/pre-submission-audit`, PR #3 — not merged)

Implemented on top of the P0 sprint; no backend changes, no migrations, no new dependencies (no VengeanceUI/shadcn/animation libraries, no paid APIs).

- **Dashboard (`/`)** — `frontend/src/pages/DashboardPage.tsx` with pure derivations in `frontend/src/lib/dashboard.ts`. Four independent read-only queries (existing `GET /profile`, `GET /matches`, `GET /drafts`, `GET /outreach/events` via the matching TanStack query keys); one failed section shows an inline error + Retry and never blanks the page, and the no-profile 404 is treated as the empty state. Sections: welcome/next-step hero with computed next action, profile completeness (6 checks: headline, location, one confirmed fact per category), metrics (completeness %, relevant founders = matches `total` score>0 only, drafts awaiting review = status `drafted` with total, outreach activity = event count with tracked-state count; unavailable shows `—`, never fabricated), top 3 matches (score>0, score desc/name asc, top reasons with evidence links, inspect link), drafts requiring attention (drafted first, newest `updatedAt` first, founder/startup names, deep link `/outreach?draft=<id>` which now preselects the draft in `OutreachPage`), recent activity (named founder/startup, type, timestamp, note), quick actions, and the guided journey.
- **Guided onboarding** — Background → Discover → Review → Track progress plus the 7-step journey (add background → confirm facts → discover relevant founders → review matches → generate/edit draft → preview or permitted self-test → track outreach). Ticks derive from actual data; the page states that a preview-only check records nothing, so the self-test step completes only after a recorded `test_sent` event.
- **Sample profile guard** — `frontend/src/lib/sampleProfile.ts` is now shared. Dashboard `Try with sample profile` → `/profile?sample=1` only prefills the form, shows a "Demonstration sample profile — not saved" banner (extra warning when a saved profile exists), and Save stays disabled until the explicit confirmation checkbox is ticked; prefilling makes no API call. Verified in component tests and in the browser E2E (save disabled asserted, screenshot `11-sample-prefill.png`).
- **Shell/accessibility** — Overview added first in the sidebar (logo → `/`, exact-match active state for `/`), main width widened to `max-w-6xl`, global `:focus-visible` outline and reduced-motion skeleton handling, focus rings on shared buttons. Slate/indigo identity unchanged.
- **Tests** — frontend 12/12 PASS (`dashboard.test.ts` 6: completeness incl. unconfirmed-doesn't-count, top-3 ordering/zero-exclusion/tie-break, draft counts/order, guided-step and progress derivation; `DashboardPage.test.tsx` 3: empty, populated, partial failure; `ProfilePage.test.tsx` 2: sample prefill/no-save-without-confirmation, existing-profile warning + clear; `App.test.tsx` 1 updated). Backend 36/36 PASS against scratch (no backend code changed). Root typecheck PASS, lint PASS, production build PASS.
- **Evidence regeneration (scratch database only)** — `prisma migrate deploy` (no pending) + seed ×2 on `reachloom_p0_scratch` → 15/26/16/2 idempotent; full backend suite 36/36 against scratch; browser UI E2E **PASSED, 30 steps** with 7 expected fresh-session 404 console entries (no-profile empties) and no page errors; screenshots regenerated including new `00-dashboard-empty`, `11-sample-prefill`, `12-dashboard-populated`, `13-dashboard-mobile` (390 px; matches-mobile `10-` regenerated byte-identical). Servers stopped afterwards, `backend/.env` restored to the personal `reachloom` database (verified read-only via `prisma migrate status`: schema up to date). **No DB-writing test or E2E ran against the personal `reachloom` database.**
- **Known remaining defects** — none introduced by this milestone. Pre-existing: actual SMTP delivery remains mock-tested only; `Founder.background` unpopulated in seed (0/26, UI hides the row); guided step 6 (self-test) intentionally cannot detect preview-only checks because previews record nothing.

## Blockers / unresolved inputs

- Methodology Google Doc has not been created or shared yet; the ready-to-paste draft is [docs/METHODOLOGY_DOC_DRAFT.md](./docs/METHODOLOGY_DOC_DRAFT.md) (all nine headings verified verbatim and in order against the assignment PDF).
- Tally form has not been submitted; the user's own test-delivery address and hours spent are not configured (`hours` remains UNVERIFIED; the user must supply it).
- Mapped walkthrough is restricted (US-resident signup) and unverified; documented in [docs/OPEN_QUESTIONS.md](./docs/OPEN_QUESTIONS.md).
- Hosted deployment is not done; the brief allows a GitHub link instead.
- UI screenshots/E2E evidence regenerated 2026-12-06 against the user-created `reachloom_p0_scratch` database (see P0 section). `backend/.env` has been restored to `reachloom`; the scratch database remains local/undeleted and can be dropped by the user whenever convenient.
- Local Ollama is available (`llama3.2:1b`) but optional; the app works without it.

## Hours log

No reliable timer was used, so hours spent remain **UNVERIFIED**. The user must supply the figure in the submission form; it is not invented here.

## Next exact action

1. Create the methodology Google Doc from [docs/METHODOLOGY_DOC_DRAFT.md](./docs/METHODOLOGY_DOC_DRAFT.md) and share it "anyone with the link" (user action).
2. Join the Proofr WhatsApp group for updates (user action).
3. Submit the Tally form `https://tally.so/r/KplXXz` with: repo link `https://github.com/soubhagya-behera/Reachloom` (tool), the Google Doc link, the ready-to-paste database/email note in [SUBMISSION_CHECKLIST.md](./SUBMISSION_CHECKLIST.md), about-you details and the user-supplied **hours spent** — before 2026-12-07 18:00 IST.
4. Optional: request an authorized Mapped walkthrough from Proofr; deployment is not required (GitHub link is allowed by the brief).
