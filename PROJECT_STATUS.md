# PROJECT_STATUS.md — living status

Last updated: 2026-12-05 (Phase 4 verification).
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

- `backend/` Express + TypeScript API, Prisma schema/migration/seed, 18 passing tests in 6 files.
- `frontend/` React + TypeScript SPA with five screens, 1 passing component test, production build.
- `docs/` engineering documents plus `docs/evidence/` E2E reports and UI screenshots.
- `reference/` assignment PDF and the user's local resume PDF (both gitignored, never committed).

## Verified quality gates (2026-12-05)

| Command | Result |
| --- | --- |
| `npm run typecheck` (root) | PASS — frontend and backend |
| `npm run lint` (root) | PASS — frontend and backend |
| `npm test` (root) | PASS — frontend 1 test; backend 18 tests in 6 files |
| `npm run build` (root) | PASS — Vite production build and backend `tsc` |
| `prisma migrate deploy` | PASS — no pending migrations |
| `npm run db:seed` | PASS (idempotent) — 15 startups, 26 founders, 15 sources, 0 email candidates |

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
- README setup verified practically: installs, env files, `prisma generate`, `migrate deploy`, idempotent seed (15/26/15/0), backend health with `dbConnected:true`, frontend served. CI performs the clean-install equivalent.
- Ready-to-paste database/founder-email note added to [SUBMISSION_CHECKLIST.md](./SUBMISSION_CHECKLIST.md): actual counts 15 startups / 26 founders / 15 sources / 0 email candidates, official-website sourcing, source-backed-only email approach with verification limits, and the cost-per-1,000 formula with explicit `TBD` time/rate/provider inputs.
- Stacked PRs merged to `main` in order (no force-push): PR #1 `feat/project-foundation` → merge commit `532174f`; PR #2 retargeted `feat/core-product` → `main` → merge commit `7cf4d75`. `main` is now the submission source. No hosting/API purchases were made.

## Blockers / unresolved inputs

- Methodology Google Doc has not been created or shared yet; the ready-to-paste draft is [docs/METHODOLOGY_DOC_DRAFT.md](./docs/METHODOLOGY_DOC_DRAFT.md) (all nine headings verified verbatim and in order against the assignment PDF).
- Tally form has not been submitted; the user's own test-delivery address and hours spent are not configured (`hours` remains UNVERIFIED; the user must supply it).
- Mapped walkthrough is restricted (US-resident signup) and unverified; documented in [docs/OPEN_QUESTIONS.md](./docs/OPEN_QUESTIONS.md).
- Hosted deployment is not done; the brief allows a GitHub link instead.
- Local Ollama is available (`llama3.2:1b`) but optional; the app works without it.

## Hours log

No reliable timer was used, so hours spent remain **UNVERIFIED**. The user must supply the figure in the submission form; it is not invented here.

## Next exact action

1. Create the methodology Google Doc from [docs/METHODOLOGY_DOC_DRAFT.md](./docs/METHODOLOGY_DOC_DRAFT.md) and share it "anyone with the link" (user action).
2. Join the Proofr WhatsApp group for updates (user action).
3. Submit the Tally form `https://tally.so/r/KplXXz` with: repo link `https://github.com/soubhagya-behera/Reachloom` (tool), the Google Doc link, the ready-to-paste database/email note in [SUBMISSION_CHECKLIST.md](./SUBMISSION_CHECKLIST.md), about-you details and the user-supplied **hours spent** — before 2026-12-07 18:00 IST.
4. Optional: request an authorized Mapped walkthrough from Proofr; deployment is not required (GitHub link is allowed by the brief).
