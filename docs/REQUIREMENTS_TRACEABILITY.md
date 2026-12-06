# docs/REQUIREMENTS_TRACEABILITY.md — requirements → implementation → evidence

Source: `reference/Proofr - Tech Internship Assignment Brief.pdf` (5 pages, read 2026-12-05).

Current state (2026-12-05): Phases 0–3 are implemented and Phase 4 verification is recorded below in §Phase 2 implementation evidence and §Phase 4 verification. Rows whose implementation location or test evidence is still a target are labelled **planned**; do not treat a planned row as complete. Unverified requirements (for example the Mapped walkthrough, the methodology Google Doc and form submission) are listed at the end.

Legend: `[REQ]` assignment requirement · `[REC]` engineering recommendation · `[INF]` inference · `[DEFERRED]` deliberately excluded from the deadline scope.

Audit corrections approved 2026-12-05: mandatory real-sample E2E (REQ-24), public Mapped inspection + eligibility note (REQ-03), four-category extraction (REQ-04), sourced founder experience fields (REQ-06), source-backed emails with no `TESTED` tier (REQ-10/REQ-33), measured cost method (REQ-10/REQ-21), license checks before install, exact methodology heading order (REQ-16), and WhatsApp checklist item (REQ-36). Dispositions: [docs/ASSIGNMENT_COMPLIANCE_AUDIT.md](./ASSIGNMENT_COMPLIANCE_AUDIT.md).

## Assignment requirements

| ID | Requirement (condensed from the brief) | Planned feature / document | Planned implementation location | Planned test evidence | Submission evidence |
| --- | --- | --- | --- | --- | --- |
| REQ-01 [REQ] | Build a cold-emailing tool of your own, with mpped.com as reference | Reachloom product | `frontend/`, `backend/` | E2E walkthrough | Tool link in form |
| REQ-02 [REQ] | Reference flow: background → find people → rank by commonality → personalized email → review → send | Full workflow | [ARCHITECTURE.md](../ARCHITECTURE.md), [DEVELOPMENT.md](../DEVELOPMENT.md) | E2E test | Walkthrough trace |
| REQ-03 [REQ] | Visit/reference Mapped, click through every screen, understand the flow, then create something similar and explain the approach | Methodology doc | [docs/METHODOLOGY_OUTLINE.md](./METHODOLOGY_OUTLINE.md) §Approach | Public homepage/FAQ/product inspection notes + eligibility restriction + authorized-walkthrough request | Google Doc link |
| REQ-04 [REQ] | Add background: CV upload or profile + a few answers; extract education, past companies, skills, interests | Profile screen + extraction service | `backend/src/services/profileService.ts`, `backend/src/services/extractionService.ts`, `frontend/src/pages/ProfilePage.tsx` | Upload/extraction unit + API tests; assert only four categories extracted | Screenshot/walkthrough |
| REQ-05 [REQ] | Ranked list of people with role, company and reason for relevance | Matching + matches page | `backend/src/services/matchingService.ts`, `frontend/src/pages/MatchesPage.tsx` | Deterministic ranking test | Walkthrough trace |
| REQ-06 [REQ] | Profile view of each person: experience and background | Founder profile page | `frontend/src/pages/FounderPage.tsx`, `GET /founders/:id` | Component + API tests; assert sourced experience/background fields present | Screenshot/walkthrough |
| REQ-07 [REQ] | Short personalized email from common ground; user reviews and edits; no real sends; test send to self enough | Draft editor + mailer allowlist | `backend/src/services/draftService.ts`, `backend/src/services/outreachService.ts`, `frontend/src/pages/OutreachPage.tsx` | Grounding + recipient tests | Test-send log (owner address) |
| REQ-08 [REQ] | Simple tracking of who was contacted and what happened next | Outreach events + timeline | `backend/src/services/outreachService.ts`, `frontend/src/pages/OutreachPage.tsx` | State transition tests | Timeline screenshot |
| REQ-09 [REQ] | Own database of Indian startups to work at; pool for recommendations; source it yourself | Curated seed dataset | `backend/prisma/seed.ts`, seed JSON, [DATA_SOURCING.md](../DATA_SOURCING.md) | Seed idempotence test | Real count + sources in form |
| REQ-10 [REQ] | Explain founder email finding, checking, cost per 1,000 founders; real sample over big database | Sourcing + cost method | [DATA_SOURCING.md](../DATA_SOURCING.md) §4–5 | Source-backed-evidence tests; assert no `TESTED`/`verified` tier and no guessed addresses | Database/email note in form |
| REQ-11 [REQ] | No API keys needed; open-source/free tools only; frugal | Deterministic core + optional Ollama | [AI_STRATEGY.md](../AI_STRATEGY.md), [docs/OPEN_SOURCE_REGISTER.md](./OPEN_SOURCE_REGISTER.md) | Fallback test with AI disabled | Methodology §Tools, §Costs |
| REQ-12 [REQ] | Any AI coding tools/frameworks/hosting allowed; AI tools encouraged | AI-assisted development, local inference optional | [DECISIONS.md](../DECISIONS.md) | N/A | Methodology §Tools and AI used |
| REQ-13 [REQ] | No hour cap; submit by Mon 7 Dec 2026, 6 PM IST | Schedule | [DEVELOPMENT.md](../DEVELOPMENT.md) | Deadline check | Form confirmation before deadline |
| REQ-14 [REQ] | Never put API keys in the repository | Secret handling | `.gitignore`, env example, [SECURITY.md](../SECURITY.md) | Secret-scan/manual check | Clean repo evidence |
| REQ-15 [REQ] | Strong UI/UX earns brownie points; simpler acceptable; core is a working tool | UX spec + screens | [UX_SPEC.md](../UX_SPEC.md), `frontend/src/` | Frontend component tests | UI walkthrough |
| REQ-16 [REQ] | Separate methodology Google Doc, open to anyone with link, exact nine headings in order | Methodology doc | [docs/METHODOLOGY_OUTLINE.md](./METHODOLOGY_OUTLINE.md) | Heading-order check including "Beyond the product (brownie points)" | Google Doc link |
| REQ-17 [REQ] | Submit tool and Doc as separate links in the Tally form | Submission | [SUBMISSION_CHECKLIST.md](../SUBMISSION_CHECKLIST.md) | Checklist sign-off | Form confirmation |
| REQ-18 [REQ] | Tool: hosted link **or** GitHub link with clear setup steps | Repo-first submission | [README.md](../README.md), [DECISIONS.md](../DECISIONS.md#adr-012--github-link-is-the-primary-submission-deployment-is-stretch) | Clean setup run | Tool link |
| REQ-19 [REQ] | GitHub repository with source code and short README | Repository | [README.md](../README.md) | Repo inspection | Repository URL |
| REQ-20 [REQ] | Methodology Google Doc link, open to anyone with the link | Sharing permissions | [SUBMISSION_CHECKLIST.md](../SUBMISSION_CHECKLIST.md) | Link opened logged out | Google Doc link |
| REQ-21 [REQ] | Database/founder-email note in form: count, sourcing, find/check emails | Note | [DATA_SOURCING.md](../DATA_SOURCING.md) | Filled note review with real 12–15 count and measured cost method | Form note |
| REQ-22 [REQ] | Optional beyond-the-product ideas | Doc section + form note | [docs/METHODOLOGY_OUTLINE.md](./METHODOLOGY_OUTLINE.md) §Beyond the product | N/A | Optional note |
| REQ-23 [REQ] | About you: details, portfolio, hours, short questions | Form fields | [SUBMISSION_CHECKLIST.md](../SUBMISSION_CHECKLIST.md) | N/A | Completed form |
| REQ-24 [REQ] | Evaluation: whole flow runs end to end on a real sample | **Mandatory** E2E sample (not stretch) | [TEST_STRATEGY.md](../TEST_STRATEGY.md), [DEVELOPMENT.md](../DEVELOPMENT.md) | Recorded walkthrough on real 12–15 seed; Playwright optional tooling | Walkthrough trace |
| REQ-25 [REQ] | Evaluation: judgment via methodology doc, honest trade-offs | Methodology doc | [docs/METHODOLOGY_OUTLINE.md](./METHODOLOGY_OUTLINE.md) | Heading/quality review | Google Doc link |
| REQ-26 [REQ] | Evaluation: database quality and credible founder-email approach | Dataset + note | [DATA_SOURCING.md](../DATA_SOURCING.md) | Seed counts + evidence checks | Form note |
| REQ-27 [REQ] | Evaluation: engineering cleanliness and frugality | Architecture + stack | [ARCHITECTURE.md](../ARCHITECTURE.md), [DECISIONS.md](../DECISIONS.md) | Test/lint output | Repository |
| REQ-28 [REQ] | Evaluation: product thinking / beyond Mapped (bonus) | Doc section | [docs/METHODOLOGY_OUTLINE.md](./METHODOLOGY_OUTLINE.md) | N/A | Doc/form note |
| REQ-29 [REQ] | Evaluation: UI/UX (bonus) | UX spec + implementation | [UX_SPEC.md](../UX_SPEC.md) | Frontend tests | UI walkthrough |
| REQ-30 [REQ] | Shortlisted candidates may be walked through; must explain code and decisions | Walkthrough prep | [DECISIONS.md](../DECISIONS.md), [ARCHITECTURE.md](../ARCHITECTURE.md) | Self-review | Walkthrough |
| REQ-31 [REQ] | Build own version; do not copy any tool | Original implementation | [OPEN_SOURCE_POLICY.md](../OPEN_SOURCE_POLICY.md) | Repo inspection | Repository |
| REQ-32 [REQ] | Respect terms of every site/API; no scraping against site rules | Manual sourcing only | [DATA_SOURCING.md](../DATA_SOURCING.md) §2–3 | Source log review | Form note |
| REQ-33 [REQ] | Do not email real founders during assignment | Mailer allowlist | [SECURITY.md](../SECURITY.md), `backend/src/services/outreachService.ts` | Preview-default + `TEST_RECIPIENT_EMAIL` refusal test | Preview/send log |
| REQ-34 [REQ] | Work must be your own | Human-reviewed AI-assisted work | [OPEN_SOURCE_POLICY.md](../OPEN_SOURCE_POLICY.md) | Commit review | Repository |
| REQ-35 [REQ] | Do your best; no perfection; figure things out, build quickly, ship | Delivery focus | [DEVELOPMENT.md](../DEVELOPMENT.md) | Phase gates | Submission |
| REQ-36 [REQ] | Submit via the form; join WhatsApp group for updates | Submission + updates | [SUBMISSION_CHECKLIST.md](../SUBMISSION_CHECKLIST.md) | Form confirmation + WhatsApp checklist item | Form confirmation |

## Functional requirement groups (Reachloom-specific)

| ID | Functional requirement | Source | Planned location | Evidence |
| --- | --- | --- | --- | --- |
| FR-01 | Add or upload background | REQ-04 | Profile service + UI | Upload/form tests |
| FR-02 | Extract education, experience, skills, interests | REQ-04 | PDF adapter + extraction service | Extraction tests |
| FR-03 | Discover Indian startups and founders | REQ-09 | Seed pipeline + startup/founder API | Seed/API tests |
| FR-04 | Display founder profiles with source evidence | REQ-06 | Founder API + UI | API/component tests |
| FR-05 | Rank founders by explainable relevance | REQ-05 | Matching service | Deterministic test |
| FR-06 | Show why every founder is recommended | REQ-05 | MatchReason model + UI | Reason completeness test |
| FR-07 | Generate personalized cold-email drafts | REQ-07 | Draft service | Grounding tests |
| FR-08 | Edit and review before sending | REQ-07 | Draft editor + PATCH route | API/UI tests |
| FR-09 | Test delivery to user's own address only | REQ-07, REQ-33 | Mailer allowlist | 403 path tests |
| FR-10 | Track drafted/test-sent/contacted/replied/follow-up | REQ-08 | Outreach events | State tests |
| FR-11 | Original startup/founder database with provenance | REQ-09 | Seed data + EvidenceSource | Seed count test |
| FR-12 | Document email discovery, verification limits, cost/1,000 | REQ-10 | [DATA_SOURCING.md](../DATA_SOURCING.md) | Note review |

## Non-functional requirements

| ID | Requirement | Source | Planned evidence |
| --- | --- | --- | --- |
| NFR-01 | TypeScript strict in frontend and backend | User direction | Typecheck command output |
| NFR-02 | Zod validation at every API boundary | User direction, REQ-31 | API 400 tests |
| NFR-03 | Thin controllers; services hold logic; repositories hold Prisma | User direction | Code review |
| NFR-04 | Frontend and backend independently runnable | User direction | Clean setup run |
| NFR-05 | No paid AI API, no mandatory keys | REQ-11 | Fallback test, config review |
| NFR-06 | Explainable, reproducible ranking | REQ-05, REQ-25 | Deterministic test |
| NFR-07 | No unverified email claims | REQ-10 | Tier/label tests |
| NFR-08 | No real founder outreach | REQ-33 | Recipient refusal test |
| NFR-09 | Safe file handling | User direction, [SECURITY.md](../SECURITY.md) | Upload validation tests |
| NFR-10 | Env-only secrets, no commits of secrets/PDF/resumes | REQ-14 | Repo scan |
| NFR-11 | Small, reviewable, cheap implementation | REQ-27 | Repository + cost note |
| NFR-12 | Deadline met with buffer | REQ-13 | Form confirmation by 18:00 IST |

## Assumptions and interpretations

- `[INF]` "mpped.com" and "Mapped" in the brief refer to the same reference tool; exact identity is unverified and recorded in [docs/OPEN_QUESTIONS.md](./OPEN_QUESTIONS.md#q1-is-the-reference-tool-mppedcom-or-mapped-and-was-the-walkthrough-completed).
- `[INF]` "Startups in India that you would want to work at" is interpreted as early-stage consumer AI / career-tech / developer-tools teams with publicly visible founders. Needs approval.
- `[INF]` A single-user local demo satisfies "the user adds their background" for an assignment evaluated on flow, not multi-tenancy.
- `[REC]` Deterministic ranking is authoritative to satisfy explainability and frugality.
- `[REC]` GitHub link first, deployment second, because the brief explicitly allows either.

## Phase 2 implementation evidence (2026-12-05)

| Requirement | Implementation location | Test evidence |
| --- | --- | --- |
| REQ-04 | `backend/src/services/profileService.ts`, `backend/src/services/extractionService.ts`, `backend/src/routes/profile.ts`, `frontend/src/pages/ProfilePage.tsx` | `backend/tests/extraction.test.ts` (4 tests), `backend/tests/workflow.test.ts` |
| REQ-05/REQ-06 | `backend/src/services/matchingService.ts`, `backend/src/services/discoveryService.ts`, `frontend/src/pages/MatchesPage.tsx`, `frontend/src/pages/FounderPage.tsx` | `backend/tests/matching.test.ts` (3 tests) |
| REQ-07 | `backend/src/services/draftService.ts`, `backend/src/services/aiService.ts`, `backend/src/routes/drafts.ts`, `frontend/src/pages/OutreachPage.tsx` | `backend/tests/ai.test.ts` (2 tests), workflow test |
| REQ-08 | `backend/src/services/outreachService.ts`, `backend/src/routes/outreach.ts` | workflow test (drafted/contacted events, no test_sent in preview) |
| REQ-09/REQ-10/REQ-26 | `backend/prisma/seed-data.json`, `backend/prisma/seed.ts`, [DATASET_VERIFICATION.md](./DATASET_VERIFICATION.md) | seed twice → 15/26/16/2 (idempotent); `backend/tests/seed-data.test.ts` |
| REQ-11 | `backend/src/services/aiService.ts`, `backend/.env.example`, CI | AI-disabled fallback test, local Ollama test in [PHASE2_REPORT.md](./PHASE2_REPORT.md) |
| REQ-15/REQ-29 | `frontend/src/App.tsx`, `frontend/src/pages/*`, `frontend/src/components/ui.tsx` | frontend test + build |

Full report: [docs/PHASE2_REPORT.md](./PHASE2_REPORT.md).

## Phase 4 verification (2026-12-05)

| Requirement | Verified evidence | Status |
| --- | --- | --- |
| REQ-01/REQ-02/REQ-24 | Real-sample E2E walkthrough in deterministic and Ollama-enabled modes; see [docs/evidence/E2E_API_DETERMINISTIC.md](./evidence/E2E_API_DETERMINISTIC.md) and [docs/evidence/E2E_API_OLLAMA.md](./evidence/E2E_API_OLLAMA.md) | VERIFIED |
| REQ-04 | PDF upload of the real resume (not logged, not retained), 14 proposed facts, confirm/edit; `backend/tests/extraction.test.ts`, `backend/tests/security.test.ts` | VERIFIED |
| REQ-05/REQ-06 | Ranking with reasons and evidence-linked founder profile; `backend/tests/matching.test.ts`, UI walkthrough | VERIFIED |
| REQ-07/REQ-33 | Draft generation, edit, preview-only test send; no founder recipient accepted; `backend/tests/workflow.test.ts` | VERIFIED (preview; SMTP path not enabled) |
| REQ-08 | Contacted/replied/follow-up events and timeline; session-scoped after the Phase 4 fix; `backend/tests/workflow.test.ts`, `backend/tests/security.test.ts` | VERIFIED |
| REQ-09/REQ-26 | Seed 15 startups / 26 founders / 16 sources / 2 source-confirmed email candidates (Qubera founders; corrected 2026-12-06 after re-verifying Qubera's official site); [DATASET_VERIFICATION.md](./DATASET_VERIFICATION.md) | VERIFIED |
| REQ-11/REQ-25 | Deterministic fallback and optional Ollama (`llama3.2:1b`); grounding validator; `backend/tests/ai.test.ts` | VERIFIED locally; Ollama is optional |
| REQ-15/REQ-29 | Five screens exercised in a real browser with screenshots; [docs/evidence/UI_E2E.md](./evidence/UI_E2E.md) | VERIFIED |
| REQ-14/REQ-27/REQ-31 | lint, typecheck, tests and builds pass; no secrets tracked (`git ls-files`) | VERIFIED |
| REQ-03 | Mapped is publicly inspectable but signup is US-resident-only; no authorized walkthrough confirmed | **UNVERIFIED** |
| REQ-10/REQ-21 | Email method verified on the sample (2 `source_confirmed` Qubera addresses; limits documented); cost-per-1,000 given as an explicitly illustrative scenario (100–167 hrs ≈ ₹25,000–₹41,667 at an assumed ₹250/hr; ₹0 paid provider); note ready in [SUBMISSION_CHECKLIST.md](../SUBMISSION_CHECKLIST.md) — Tally submission itself is a user action | **PARTIAL** (pending form submission only) |
| REQ-16/REQ-20 | Methodology draft exists with exact headings in order (`docs/METHODOLOGY_DOC_DRAFT.md`, reconciled in the P0 sprint); the Google Doc itself is not yet created/shared | **NOT DONE** (external user action) |
| REQ-17/REQ-19/REQ-23/REQ-36 | GitHub repository exists; Tally form, Doc link and WhatsApp group are pending user action | **NOT DONE** |

## P0 correction sprint evidence (2026-12-06, branch `feat/pre-submission-audit`, PR #3)

Independent-audit findings fixed and verified; the full backend suite runs in CI against an isolated PostgreSQL service (never the personal dev database).

| Finding | Fix | Test evidence |
| --- | --- | --- |
| PDF extraction dropped education/experience on real CVs (page text joined into one line) | Preserve pdfjs `hasEOL` line boundaries; strip emails/URLs/phones from retained labels; per-fact confidence passthrough | `backend/tests/extraction.test.ts` (6 tests incl. full PDF→facts pipeline + PII stripping); diagnostic on the real CV: education 0→1, experience 0→7, skills 14, interests 0 (counts only) |
| Manual profile could not enter education/experience | Four-category manual form + sample-profile prefill | `frontend/src/pages/ProfilePage.tsx`; API kinds already supported (`contracts.ts`) |
| Shared-skill factor never fired on real seed; generic token collisions; UUID tie-break; zero-score "recommendations"; GET /matches wrote DB, no pagination/total, no founder fields | Phrase-aware signal vocabulary from sourced text, stopword/generic exclusions, institution-gated education, name tie-break, confirmed-facts-only, read-only live ranking with pagination + enriched payload + evidence links | `backend/tests/matching-seed.test.ts` (venture capital, BFSI, product-manager alias, IIT, generic-collision guards, tie-break); `matching.test.ts` |
| Draft claimed overlap unconditionally, tautological bio, headline signature, lowercased skills, regeneration overwrote edits | Overlap sentence from actual match reasons (omitted when none), experience over meta-bio, `Best regards` sign-off, original-case labels, idempotent generate (`existingDraft`) | `backend/tests/draft.test.ts` (pure `buildDraftBody` honesty cases) |
| Unsaved edits could be test-sent silently; timeline unattributable | Dirty indicator + Test send disabled until saved; evidence panel; timeline shows founder/startup/note; status summary + next-action hint | `frontend/src/pages/OutreachPage.tsx`, `FounderPage.tsx` grounding list; session isolation unchanged (`security.test.ts`, CI) |
| Stale docs (test counts, repository layer, shadcn, proposed-contract wording) | Reconciled README/ARCHITECTURE/API_CONTRACT/DATA_MODEL/AI_STRATEGY/UX_SPEC/TEST_STRATEGY/methodology draft | This section + `PROJECT_STATUS.md` P0 entry |

Remaining known gaps: actual SMTP delivery is mock-tested only (never delivered); `Founder.background` unpopulated in seed (0/26, UI hides row); UI screenshots/E2E still predate the P0 changes and must be regenerated against an isolated database before submission; overview dashboard is next sprint by decision.

## Milestone 7 evidence — overview dashboard + guided onboarding (2026-12-06, branch `feat/pre-submission-audit`, PR #3)

| Requirement | Fix / implementation | Test evidence |
| --- | --- | --- |
| REQ-02 / REQ-15 / REQ-29 | Overview dashboard at `/` (profile management remains `/profile`): welcome + computed next step, completeness (6 confirmed-fact checks), real-data metrics, top 3 score>0 matches with reasons/evidence/inspect links, drafts requiring attention with `/outreach?draft=<id>` deep link, recent named activity, quick actions, Background → Discover → Review → Track progress and 7-step guided journey (`frontend/src/pages/DashboardPage.tsx`, pure helpers `frontend/src/lib/dashboard.ts`; no backend changes, no new endpoints, GETs stay read-only) | `frontend/src/lib/dashboard.test.ts` (6), `frontend/src/pages/DashboardPage.test.tsx` (3: empty / populated / partial failure); UI E2E screenshots `00-dashboard-empty.png`, `12-dashboard-populated.png`, `13-dashboard-mobile.png` |
| REQ-04 (sample onboarding) | `Try with sample profile` → `/profile?sample=1` prefills only via shared `lib/sampleProfile.ts`; amber "not saved" banner, extra warning over an existing saved profile, Save disabled until explicit confirmation checkbox; `OutreachPage` preselects `?draft=` | `frontend/src/pages/ProfilePage.test.tsx` (2: no API call on prefill, no save without confirmation, clear-sample); E2E step `sample_prefill_not_saved` + `11-sample-prefill.png` |
| REQ-24 | Browser E2E regenerated against the isolated scratch database only (`reachloom_p0_scratch`): 30 steps PASSED, no page errors; full backend suite 36/36 on scratch; personal `reachloom` database untouched (env restored, `prisma migrate status` read-only) | `docs/evidence/UI_E2E.md`, screenshots `00`–`13` in `docs/evidence/screenshots/` |

Remaining known gaps (unchanged by this milestone): actual SMTP delivery is mock-tested only (never delivered); `Founder.background` unpopulated in seed (0/26, UI hides row); the guided self-test step completes only on a recorded `test_sent` event because preview-only sends record nothing by design.

## Anonymous workspace lifecycle correction (2026-12-06, uncommitted on `feat/pre-submission-audit`)

| Requirement | Fix / implementation | Test evidence |
| --- | --- | --- |
| Persistent anonymous workspace, no mandatory login (ADR-023) | Server-issued opaque token in `HttpOnly`/`SameSite=Lax`/`Secure`-in-production cookie, SHA-256 hash stored server-side, 180-day sliding renewal (`backend/src/middleware/session.ts`); token never in localStorage | `backend/tests/workspace.test.ts` cookie/renewal/restore tests; browser E2E steps `workspace_cookie_set`, `refresh_persists_profile`, `second_tab_same_workspace` |
| One workspace → one profile; second CV merges, never replaces | `UserProfile.sessionId` unique; `POST /profile` upserts (201 create / 200 merge); `ingestResumeText` appends proposed facts to the existing profile in a `CvExtractionBatch`; latest-profile-wins readers replaced by `requireProfile` in matching/drafts/outreach | `workspace.test.ts` (merge-on-second-save, CV1 6 confirmed → CV2 same profile, batch count 2, profile count 1); browser E2E `same_profile_after_cv1`, `reupload_same_profile_no_duplicates` |
| CV upload summary card + history with filename metadata | `CvExtractionBatch.fileName` (sanitized basename; migration `20261206210000_add_batch_filename` applied to scratch only); `GET /profile` returns `extractionBatches` newest-first (`fileType: "PDF"`); UI summary card, “Upload another CV”, processing/failed-with-retry states, compact history (`ProfilePage.tsx`) | `workspace.test.ts` filename/history/sanitize test (basename persisted, `../../evil.pdf` → `evil.pdf`, history order, confirmed fact + draft intact); frontend first/second/duplicate-only/failure-retry/refresh-history tests |
| Duplicate-safe re-upload (case/whitespace/aliases) | Canonical label key (`canonicalLabel`: trim/collapse/lowercase/trailing-punctuation, `nodejs→node.js`, `postgres→postgresql`) stored as `normalizedLabel`, DB-unique per `(profileId, kind)` | `workspace.test.ts` same-file re-upload (0 added, all duplicates skipped, confirmed fact kept) |
| Conflicts never silently overwrite confirmed facts | Token-overlap (Jaccard ≥ 0.5) proposals carry `conflictsWithFactId`; confirming explicitly replaces the flagged fact in one transaction, rejecting keeps it | `workspace.test.ts` Globex/Acme confirm-&-replace (6−1+3=8 confirmed, canonical-unique) and reject-keeps cases; frontend conflict-flag test |
| Drafts/history survive re-upload; cross-workspace isolation | Drafts/events scoped to the single profile; all fact/draft access ownership-checked | `workspace.test.ts` H/F tests; browser E2E `draft_survives_reupload` |
| Honest lost-identity handling | Non-sensitive localStorage marker (no token/id) drives a "previous profile can't be recovered" notice when the cookie workspace is gone; old rows untouched, nothing migrated | Frontend lost-workspace tests; browser E2E `lost_workspace_notice_shown`, `lost_workspace_not_recovered` |
| Reset disabled (forensic safeguard, supersedes explicit reset) | `POST /api/profile/reset` always returns `410 RESET_DISABLED`; destructive service function removed; no UI reset control (`ProfilePage.tsx`, `lib/api.ts`) | `workspace.test.ts` disabled-reset test (410 for every body, profile/facts/draft/events intact in API + DB, other workspace untouched); frontend no-reset-control test; browser E2E `no_reset_control_in_ui`, `reset_endpoint_rejected`, `profile_survives_disabled_reset`. Incident + WAL evidence: [PROJECT_STATUS.md](../PROJECT_STATUS.md) |
| Migration/back-compat | `20261206200000_anonymous_workspace_single_profile`: batches table, canonical backfill, within-workspace merge into earliest profile (confirmed-first fact dedupe, draft merge keeping most-recently-updated, events repointed), then unique constraints. Applied to scratch only; personal `reachloom` NOT migrated in this change | Scratch: applies clean, 8 duplicate-profile workspaces merged (143→135 profiles), verified counts; personal DB proposed action reported in `PROJECT_STATUS.md` |

## Deferred scope

| Item | Reason | Decision |
| --- | --- | --- |
| Advanced RAG / embeddings / pgvector | Small curated corpus; deterministic matching is more explainable | [ADR-011](../DECISIONS.md#adr-011--no-pgvector--advanced-rag-in-deadline-scope) |
| Complex authentication / multi-tenant accounts | Not required; deadline priority | [ADR-009](../DECISIONS.md#adr-009--single-user-demo-no-production-authentication) |
| Queues, analytics, webhooks | Not required | [DEVELOPMENT.md](../DEVELOPMENT.md) |
| Real founder email verification at scale | Prohibited/irrelevant during assignment; documented only | [DATA_SOURCING.md](../DATA_SOURCING.md) |
| OCR for scanned CVs | Extra dependency/time; manual fallback exists | [AI_STRATEGY.md](../AI_STRATEGY.md) |
| Hosted deployment | Stretch only; GitHub link accepted | [ADR-012](../DECISIONS.md#adr-012--github-link-is-the-primary-submission-deployment-is-stretch) |
