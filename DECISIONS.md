# DECISIONS.md — architecture decision records

Status values: PROPOSED (needs user approval), ACCEPTED (approved for implementation), REJECTED, DEFERRED, SUPERSEDED.
No decision is marked ACCEPTED in Phase 0 unless the user's brief already fixed it.

## 2026-12-05 approvals

The user approved the remaining Phase 0 decisions and authorized Phase 1. New ADR-015…ADR-022 record those approvals. Earlier ADRs are preserved verbatim; where a newer decision narrows an older one, the older ADR is marked SUPERSEDED with a pointer and its original text remains. All library licenses must still be inspected before installation (mandatory process in [OPEN_SOURCE_POLICY.md](./OPEN_SOURCE_POLICY.md)).

---

## ADR-001 — Monorepo with `frontend/` and `backend/`

- **Context:** need independently runnable client and server, simple review, no unnecessary services.
- **Options:** (a) two directories in one repo; (b) nested workspace tooling; (c) separate repositories.
- **Chosen:** (a) `frontend/` and `backend/` in one repository, no workspace manager in the deadline scope.
- **Rationale:** matches the brief's architecture principle; simplest reproducible setup; avoids cross-repo link complexity during submission.
- **Trade-offs:** duplicated dev scripts and some config; acceptable.
- **Status:** ACCEPTED (fixed by user direction).
- **Consequences:** no shared build system assumption; typed contracts duplicated carefully or kept in a tiny shared file until needed.

## ADR-002 — React + Vite + TypeScript strict, not Next.js

- **Context:** fixed frontend direction; Express must stay a separate backend.
- **Options:** (a) Vite SPA; (b) Next.js full-stack; (c) plain HTML/JS.
- **Chosen:** (a).
- **Rationale:** keeps frontend independently runnable, avoids conflating Express with a framework server, fastest local iteration.
- **Trade-offs:** no SSR; acceptable for a demo evaluated on flow, not SEO.
- **Status:** ACCEPTED (fixed by user direction).

## ADR-003 — Express REST API with Zod validation and centralized errors

- **Context:** typed boundary, thin controllers, business logic in services.
- **Chosen:** Express routes → Zod parse → service → repository; one error-handling middleware producing a uniform error shape.
- **Rationale:** explicit, reviewable, matches [API_CONTRACT.md](./API_CONTRACT.md).
- **Trade-offs:** more boilerplate than RPC frameworks; worth it for clarity.
- **Status:** ACCEPTED (fixed by user direction).

## ADR-004 — PostgreSQL + Prisma with migrations

- **Context:** relational data, provenance, outreach state.
- **Chosen:** PostgreSQL; Prisma schema; `prisma migrate` only; seed script for curated public data.
- **Rationale:** constraints and indexes for uniqueness and ranking queries; migrations keep history reviewable.
- **Trade-offs:** hosted Postgres setup may need credentials; local Postgres is acceptable for the demo.
- **Status:** ACCEPTED (fixed by user direction).

## ADR-005 — Deterministic matching is primary; Ollama is optional

- **Context:** must work with no API keys and no guaranteed local model; assignment rewards explainability.
- **Options:** (a) deterministic weighted scoring only; (b) LLM-only ranking; (c) hybrid with hard fallback.
- **Chosen:** (c) hybrid where the deterministic scorer is authoritative and always produces the ranked list and reasons; an optional Ollama pass may polish phrasing but cannot change scores.
- **Rationale:** explainable, reproducible, testable, no hard AI dependency.
- **Trade-offs:** less "magic" than pure LLM ranking; acceptable and arguably better for judgment evaluation.
- **Status:** ACCEPTED (fixed by user direction and brief REQ-11).
- **Consequences:** [AI_STRATEGY.md](./AI_STRATEGY.md) defines factor weights and fallbacks.

## ADR-006 — PDF extraction in Node with an open-source library

- **Context:** CV upload must be parsed without paid APIs; Python `pypdf` is present locally but is not a runtime dependency of the hosted Node app.
- **Options:** (a) `pdfjs-dist` in Node; (b) spawn Python `pypdf`; (c) paid extraction API.
- **Chosen:** (a) for the application; `pypdf`/`pdftotext` only as local development verification tools. (c) rejected by REQ-11.
- **Rationale:** no Python requirement at runtime; open-source; text-only extraction avoids storing the original CV.
- **Trade-offs:** scanned/image PDFs need OCR, which is out of scope; manual text entry is the fallback.
- **Status:** ACCEPTED (user approval 2026-12-05). `pdfjs-dist` 6.5.438 license inspected (Apache-2.0) before install; see [docs/OPEN_SOURCE_REGISTER.md](./docs/OPEN_SOURCE_REGISTER.md) and `NOTICE`. P0 sprint: extraction now preserves `hasEOL` line boundaries.

## ADR-007 — No "verified" label from syntax or MX checks

- **Context:** founder email claims must be credible, not invented.
- **Options:** (a) label syntax/MX as verified; (b) tiered evidence with explicit limits.
- **Chosen:** (b) tiers: syntax_checked → mx_checked → pattern_inferred → source_confirmed → tested; only an actual confirmed response may be called confirmed, and the UI says "not verified" otherwise.
- **Rationale:** REQ-10 and the user's critical instruction; MX records prove domain mail capability, not mailbox existence.
- **Trade-offs:** fewer "verified" badges; honesty wins.
- **Status:** ACCEPTED (fixed by user direction).

## ADR-008 — Test sends only to the user's own address

- **Context:** REQ-07, REQ-33; Nodemailer is optional.
- **Chosen:** mailer disabled unless `SMTP_ENABLED=true`; recipient must equal `TEST_RECIPIENT` (the user's own address); no bulk endpoint; no founder address used as a recipient during the assignment.
- **Rationale:** prevents accidental outreach to real people.
- **Trade-offs:** no real send testing; acceptable.
- **Status:** ACCEPTED (fixed by brief and user direction); narrowed by ADR-016: default is preview-only, never an actual founder send.

## ADR-009 — Single-user demo, no production authentication

- **Context:** no requirement for multi-user accounts; deadline is two days away.
- **Options:** (a) no auth locally; (b) full email/password + sessions; (c) single operator token for deployment.
- **Chosen:** local single-user default; when deployed, one operator token from `ADMIN_TOKEN` env guarding mutating routes. Explicitly document as demo-only, not production multi-tenant.
- **Rationale:** protects a hosted instance at near-zero cost without eating deadline time.
- **Trade-offs:** no per-user isolation; hidden state shared by all visitors of a deployed demo. Mitigated by not publishing a hosted URL unless needed.
- **Status:** SUPERSEDED by ADR-019 (isolated anonymous demo sessions, approved 2026-12-05). Original reasoning preserved; a single shared token is no longer sufficient for a public demo.
- **Consequences:** [SECURITY.md](./SECURITY.md) must state this limitation plainly.

## ADR-010 — Small curated seed dataset with provenance

- **Context:** REQ-09, REQ-10: a working approach on a real sample matters more than a big database.
- **Chosen:** 10–30 Indian startups target, each with at least one founder and at least one public evidence source; committed seed file in the repo; no invented emails.
- **Rationale:** credible, reviewable, fast, honest.
- **Trade-offs:** narrow coverage; ranking quality limited by sample size.
- **Status:** ACCEPTED; narrowed by ADR-017 to 12–15 real startups across multiple sectors, with per-fact provenance.

## ADR-011 — No pgvector / advanced RAG in deadline scope

- **Context:** time constraint; matching can be done deterministically on a small sample.
- **Chosen:** DEFERRED. Revisit only if the core flow is finished early and vector search adds measurable value.
- **Rationale:** avoids infrastructure complexity and model downloads.
- **Status:** DEFERRED.

## ADR-012 — GitHub link is the primary submission; deployment is stretch

- **Context:** REQ-17/REQ-18 allow a hosted link or a GitHub link with setup steps.
- **Chosen:** make the GitHub link complete first; attempt Vercel frontend + separate Express host only afterwards.
- **Rationale:** guaranteed submission path; deployment accounts/limits unverified.
- **Trade-offs:** may not have a hosted demo.
- **Status:** ACCEPTED.

## ADR-013 — Zod schemas define API validation at the boundary

- **Context:** TypeScript types disappear at runtime; all incoming data must be validated.
- **Chosen:** Zod schemas in the backend for every request and in the frontend for forms; response shapes documented in [API_CONTRACT.md](./API_CONTRACT.md).
- **Rationale:** one source of truth for validation and inferred types.
- **Status:** ACCEPTED (fixed by user direction).

## ADR-014 — shadcn/ui selectively, not as a wholesale design system

- **Context:** UI/UX is brownie points; speed matters.
- **Chosen:** use a small set of primitives (Button, Card, Input, Badge, Dialog, Table/Skeleton) where they save time; custom components for ranking, evidence and draft review.
- **Rationale:** avoids setup overhead while giving a coherent look.
- **Status:** REJECTED for this deadline scope (2026-12-06 P0 sprint decision): no shadcn/ui components were installed; `frontend/src/components/ui.tsx` contains hand-rolled primitives instead. Revisit only in the later premium-UI sprint with deliberate dependency approval.

---

## ADR-015 — Public Mapped walkthrough and eligibility restriction

- **Context:** the brief asks the applicant to sign up and click through Mapped; the public product has US-resident eligibility restrictions (public homepage/FAQ/product information).
- **Options:** (a) sign up anyway; (b) inspect only public pages and document the restriction; (c) skip the reference study.
- **Chosen:** (b) plus a request to Proofr for an authorized walkthrough alternative.
- **Rationale:** respect access restrictions and terms; do not bypass eligibility; do not copy Mapped's implementation or assets.
- **Trade-offs:** less direct product familiarity; honesty and compliance take priority.
- **Status:** ACCEPTED (user approval 2026-12-05). Recorded in [docs/ASSIGNMENT_COMPLIANCE_AUDIT.md](./docs/ASSIGNMENT_COMPLIANCE_AUDIT.md).
- **Consequences:** REQ-03 evidence is public inspection notes + the restriction note + the request for an authorized alternative; never claim an account walkthrough.

## ADR-016 — Preview-only email default

- **Context:** the brief allows a test send to yourself and forbids real founder sends.
- **Chosen:** default generation result is a preview; no network send unless the operator explicitly enables local Nodemailer SMTP. The only permitted actual test recipient is `TEST_RECIPIENT_EMAIL`, checked before any SMTP call. Hosted demo must never send to founders.
- **Rationale:** eliminates accidental outreach and works with no credentials.
- **Trade-offs:** an actual self-send requires optional local SMTP setup; preview-only must be labelled as such.
- **Status:** ACCEPTED (user approval 2026-12-05); narrows ADR-008.

## ADR-017 — Curated 12–15 startup dataset with provenance

- **Context:** a working real sample matters more than a large database.
- **Chosen:** 12–15 real Indian startups, multiple sectors, from official company pages, public founder profiles and credible published interviews/announcements. Every important factual record carries a source URL, title and capture date.
- **Rejected:** prohibited scraping, purchased contact lists, guessed fields.
- **Status:** ACCEPTED (user approval 2026-12-05); narrows ADR-010.
- **Consequences:** seed dataset prepared in Phase 1; sourcings logged in [DATA_SOURCING.md](./DATA_SOURCING.md).

## ADR-018 — Source-backed email evidence only

- **Context:** audit found the `tested` tier misleading.
- **Chosen:** only source-backed addresses may be stored; no fabricated or guessed addresses; no "verified" claim from syntax or MX; remove the `tested` candidate tier. Syntax/MX may be recorded as weak signals with explicit limits.
- **Status:** ACCEPTED (user approval 2026-12-05); supersedes the `tested` tier in ADR-007's tier list.
- **Consequences:** schema, API and docs updated before implementation; see [DATA_MODEL.md](./DATA_MODEL.md).

## ADR-019 — Isolated anonymous demo sessions

- **Context:** a public demo must not leak one visitor's resume, profile or drafts to another.
- **Chosen:** anonymous session-scoped state (server-side session ID in an HttpOnly cookie, scoped queries by session); public seed startup/founder data is read-only; original CV files are not retained.
- **Rationale:** satisfies the hosted-demo requirement without building full accounts.
- **Trade-offs:** sessions expire; not production multi-tenant auth.
- **Status:** ACCEPTED (user approval 2026-12-05); supersedes ADR-009 for hosted use.

## ADR-020 — Ollama optional, local-only, labelled mode

- **Context:** must work without AI; no blind large model downloads.
- **Chosen:** inspect existing Ollama installation and machine resources first; optional local inference only; deterministic fallback always available; expose the actual generation mode (`template` / `ollama_polished`) in API and UI.
- **Status:** ACCEPTED (user approval 2026-12-05); reinforces ADR-005. Verified locally 2026-12-05: Ollama 0.40.21 with existing `llama3.2:1b`, bounded generation/JSON/rewrite tests passed, invalid/timeout paths fall back to templates; enabled only in the ignored local `.env`, never required by examples, CI or the hosted app.

## ADR-021 — Fixed stack and no extra runtimes

- **Context:** assignment requires frugality and a clear stack.
- **Chosen:** React + Vite + TS strict frontend; Node + Express + TS strict backend; PostgreSQL + Prisma; Zod; PDF.js/unpdf-compatible extraction; Vitest, Supertest, Playwright. No Java backend, no separate Python service unless a demonstrated blocker requires one.
- **Status:** ACCEPTED (user approval 2026-12-05).

## ADR-022 — Hosting targets

- **Context:** frontend and backend must be independently deployable.
- **Chosen:** evaluate Vercel for the static frontend; separate Express host (Render fallback); Neon PostgreSQL as the candidate hosted database. No committed secrets; no dependency on persistent local files.
- **Status:** ACCEPTED (user approval 2026-12-05). GitHub link with setup steps remains the guaranteed submission path (ADR-012).

## ADR-023 — Persistent anonymous workspace with exactly one profile (2026-12-06)

- **Context:** the ADR-019 demo session created a new `UserProfile` row on every manual save and every CV upload, and every reader took the latest row (`orderBy createdAt desc`). A second CV therefore hid the previous profile — facts, drafts and history under the older profile became invisible even though nothing was deleted (see the seven-facts investigation in [PROJECT_STATUS.md](./PROJECT_STATUS.md)). Sessions also expired after a fixed 12 hours with no renewal.
- **Chosen:** one anonymous workspace (`DemoSession`, cookie `reachloom_session`: server-issued opaque token, only its SHA-256 hash stored, `HttpOnly`, `SameSite=Lax`, `Secure` in production, 180-day lifetime with sliding renewal past the half-life) owns **at most one** profile, enforced by a unique `sessionId`. CV uploads append proposed facts to that profile in tracked `CvExtractionBatch` rows, de-duplicated by a canonical label key; probable updates to confirmed facts are flagged proposals only. Profile reset is an explicit confirmed action scoped to the workspace. Supersedes ADR-019's "sessions expire" trade-off and the latest-profile-wins behaviour; accounts remain out of scope for the MVP.
- **Trade-offs:** clearing cookies/storage (or 180 days unused) still loses access to a workspace — there is no account to recover it with, and the UI now says so honestly instead of silently starting over. The migration merges pre-existing duplicate profiles **within** each workspace into its earliest profile (facts de-duplicated confirmed-first, drafts merged keeping the most recently updated per founder, events repointed); it never moves data between workspaces.
- **Status:** ACCEPTED (user direction 2026-12-06, assignment MVP without mandatory login).
- **Consequences:** schema/migration `20261206200000_anonymous_workspace_single_profile`, `backend/src/services/profileService.ts`, `backend/tests/workspace.test.ts`, `docs/evidence/workspace-e2e.mjs`; see [ARCHITECTURE.md](./ARCHITECTURE.md#anonymous-workspace-identity-and-profile-lifecycle) and [DATA_MODEL.md](./DATA_MODEL.md).

## ADR-024 — Disable profile reset for the submission MVP (2026-12-06)

- **Context:** a forensic investigation (2026-12-06) proved via PostgreSQL WAL decoding that one authenticated `POST /api/profile/reset {confirm:true}` transaction (commit `2026-12-06 18:50:19.395 IST`, TX 215938) permanently deleted a previously verified scratch profile with its 15 facts, 3 drafts and 3 outreach events. There was no soft-delete, audit trail or pre-deletion backup, and no WAL archive/PITR path, so the data is unrecoverable. The exact actor is **unverified** (no request/audit logging exists; the only known holder of that workspace cookie was the owner's browser — see [PROJECT_STATUS.md](./PROJECT_STATUS.md)).
- **Chosen:** disable reset for the submission MVP — the endpoint always returns `410 RESET_DISABLED`, the destructive `resetProfile` service function and its schema are removed, and the UI control is removed. No soft-delete/recovery architecture is introduced in this change. Supersedes only the reset sentence of ADR-023; the anonymous workspace (one profile per workspace, CV append/merge, ownership checks, lost-identity handling) is unchanged. Per-fact delete of the owner's own fact remains.
- **Trade-offs:** users cannot start over through the UI for this submission; that is preferable to irreversible unattributable deletion with ~1 day to the deadline. A future version should add an audit trail plus soft-delete/recovery window before any destructive action is re-enabled.
- **Status:** ACCEPTED (user direction 2026-12-06).
- **Consequences:** `backend/src/routes/profile.ts`, `backend/src/contracts.ts`, `backend/src/services/profileService.ts`, `frontend/src/lib/api.ts`, `frontend/src/pages/ProfilePage.tsx`, `backend/tests/workspace.test.ts`, `frontend/src/pages/ProfilePage.test.tsx`, `docs/evidence/workspace-e2e.mjs`; forensic backup preserved locally at `postgres-backups/reachloom_p0_scratch-20261206-194310.dump` (gitignored, post-deletion snapshot).

---

## Unresolved decisions

Q1–Q9 were resolved or converted to external follow-ups on 2026-12-05; their history remains in [docs/OPEN_QUESTIONS.md](./docs/OPEN_QUESTIONS.md). Nothing was silently resolved: each disposition records the user's approval. Remaining follow-ups are the authorized Mapped-walkthrough request and the hours figure for the form.
