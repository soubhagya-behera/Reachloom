# DEVELOPMENT.md — phased implementation plan

This plan is written against the hard deadline: **Monday, 7 December 2026, 6:00 PM IST**.
Today is Saturday, 5 December 2026. Times below are IST and are indicative time boxes, not commitments.

## Protected priority order

1. Complete end-to-end core workflow (background → discovery → ranking → draft → review → test send → tracking).
2. Small but credible Indian startup/founder dataset with source evidence.
3. Explainable matching.
4. Editable personalized email drafts grounded in sourced facts.
5. Outreach tracking.
6. Methodology and sourcing document.
7. Testing and reproducible setup.
8. GitHub submission.
9. Vercel frontend deployment and separate Express API deployment if time and hosting constraints permit.

Explicitly **not** on the deadline path: advanced RAG, vector search, complex authentication, job queues, analytics dashboards, microservices, paid AI APIs. See [DEFERRED items](./docs/REQUIREMENTS_TRACEABILITY.md#deferred-scope).

## Approved decisions (2026-12-05)

The user approved: public Mapped homepage/FAQ inspection with the US-resident eligibility restriction documented and an authorized-walkthrough alternative requested; preview-only email default with optional local SMTP and `TEST_RECIPIENT_EMAIL` allowlist; a curated 12–15 startup multi-sector dataset with provenance; source-backed emails only and removal of the `TESTED` tier; isolated anonymous demo sessions with read-only public seed data; optional local-only Ollama with labelled generation mode; the fixed TS/React/Express/Prisma/Zod/PDF.js/Vitest/Supertest/Playwright stack with no Java backend and no separate Python service unless a proven blocker; Vercel + separate Express (Render fallback) and Neon PostgreSQL as hosting candidates. Details and ADRs: [DECISIONS.md](./DECISIONS.md).

Required audit corrections are applied in the relevant docs and enforced as gates: mandatory real-sample E2E, Mapped public-inspection evidence, four-category resume extraction, sourced founder experience fields, measured cost-per-1,000 methodology, license checks before install, no verified-address claims, exact methodology heading order.

## Phases and gates

### Phase 0 — Specification baseline (completed 2026-12-05; audit corrections approved)

- **Scope:** read the PDF; create all documentation; no code, no installs, no scaffolding.
- **Exit criteria:** every required document exists; requirement IDs stable; links resolve; no implementation artifacts; status updated with actual evidence.
- **Gate:** user review of [docs/OPEN_QUESTIONS.md](./docs/OPEN_QUESTIONS.md) before implementation begins. **Gate passed 2026-12-05** with approved decisions and audit corrections recorded in [DECISIONS.md](./DECISIONS.md) and [docs/ASSIGNMENT_COMPLIANCE_AUDIT.md](./docs/ASSIGNMENT_COMPLIANCE_AUDIT.md).

### Phase 1 — Foundation + dataset (COMPLETE 2026-12-05)

Evidence: [docs/PHASE1_REPORT.md](./docs/PHASE1_REPORT.md).

- **Scope:** monorepo directories, TS strict configs, `.gitignore`, env examples with placeholders, Prisma schema + initial migration, seed script, curated 12–15 real Indian startups across multiple sectors with per-fact provenance, Zod contract types, anonymous session scaffolding, `/api/health` with DB connectivity check, CI for lint/typecheck/tests/builds, dependency license inspections.
- **Depends on:** Phase 0 gate passed; license checks in [docs/OPEN_SOURCE_REGISTER.md](./docs/OPEN_SOURCE_REGISTER.md) before install/reuse.
- **Exit criteria:** `backend` starts and serves `GET /api/health` including a DB connectivity result; `prisma migrate` applies from scratch; seed is repeatable; 12–15 rows each with source URL/title/capture date; no fabricated email addresses; frontend build succeeds independently; CI file present; no PDF, resume, `.env` or credential staged.
- **Recovery trigger:** if sourcing takes longer than the time box, freeze at 12 startups and continue; do not expand breadth or add advanced features.

### Mandatory acceptance gate (audit correction A-1)

The full workflow on the **real curated sample** must run end to end before submission: background → matches with reasons → founder profile → grounded draft → edit/review → preview (or permitted self-test) → outreach tracking. Playwright automation is optional tooling; a recorded manual walkthrough with the real seed is acceptable evidence, but the walkthrough itself is **mandatory**, not a stretch goal. Evidence must be recorded in [PROJECT_STATUS.md](./PROJECT_STATUS.md) and the submission checklist.

Next milestone after this phase: Phase 2 — backend core services (profile facts, deterministic matching, draft generation with template fallback, outreach state) and the remaining PROPOSED API routes.

### Phase 2 — Backend core (COMPLETE 2026-12-05)

Evidence: [docs/PHASE2_REPORT.md](./docs/PHASE2_REPORT.md).

- **Scope:** profile fact extraction and editing, deterministic ranking service with reason objects, draft generation with template fallback and optional Ollama adapter, outreach state service, rest of the PROPOSED API routes, centralized errors, Zod validation.
- **Exit criteria:** API integration tests pass for the full workflow; deterministic fallback works with `OLLAMA_ENABLED=false`; no email sent to any non-owner address.
- **Recovery trigger:** if Ollama integration is unstable, ship deterministic templates only and document it as a limitation.

### Phase 3 — Frontend workflow (COMPLETE 2026-12-05)

Five screens implemented in the same vertical slices; see [docs/PHASE2_REPORT.md](./docs/PHASE2_REPORT.md).

- **Scope:** React Router pages, TanStack Query data layer, React Hook Form + Zod forms, shadcn/ui primitives where useful, five reference screens, empty/loading/error/success states.
- **Exit criteria:** a user can complete the whole flow in the browser against a seeded backend; TypeScript strict passes.
- **Recovery trigger:** if styling runs long, keep semantic unstyled-but-usable screens; UI/UX is brownie points, not core.

### Phase 4 — Integration, security, polish (COMPLETE 2026-12-05; P0 corrections 2026-12-06)

- **Scope:** E2E sample run, upload validation tests, recipient allowlist test, XSS/injection checks, lint/typecheck/test, README setup steps, small UX polish.
- **Exit criteria:** all acceptance gates in [TEST_STRATEGY.md](./TEST_STRATEGY.md) pass; security review recorded in [PROJECT_STATUS.md](./PROJECT_STATUS.md).
- **Recovery trigger:** cut polish before cutting tests or the E2E sample.

### Phase 5 — Methodology and submission

- **Scope:** fill the nine headings in [docs/METHODOLOGY_OUTLINE.md](./docs/METHODOLOGY_OUTLINE.md) into a Google Doc open to anyone with the link; record actual startup count and sourcing method; finalize GitHub README and links; submit via the Tally form.
- **Exit criteria:** [SUBMISSION_CHECKLIST.md](./SUBMISSION_CHECKLIST.md) fully checked with real links; submission before 6:00 PM IST.
- **Recovery trigger:** if deployment fails, submit the GitHub link with clear setup steps (explicitly allowed by the brief).

### Phase 6 — Walkthrough readiness (post-submission, if invited)

- **Scope:** be able to explain code, architecture and trade-offs; no new features required.

## Dependencies

| Item | Needed by | Owner | Blocking? |
| --- | --- | --- | --- |
| Phase 0 doc approval | Phase 1 | User | RESOLVED 2026-12-05 — approved |
| GitHub repository | Phase 5 | User | Yes for submission; not for coding |
| Test recipient address (`TEST_RECIPIENT_EMAIL`) | Phase 4 | User | Only for actual test send; preview is default |
| SMTP credentials for test send | Phase 4 | User | Optional; mailer disabled by default |
| Local Ollama runtime/model | Phase 2 | User | No; check existing install/resources, no blind download, deterministic fallback exists |
| Hosted PostgreSQL URL (Neon candidate) | Phase 1/5 | User | Local Postgres acceptable for demo |
| Vercel frontend / Express host (Render fallback) | Phase 5 stretch | User | No; GitHub link is sufficient |
| Google Doc with link sharing | Phase 5 | User | Yes for submission |

## Indicative schedule

| When (IST) | Work | Deliverable |
| --- | --- | --- |
| Sat 05 Dec, evening | Phase 0 | This documentation baseline |
| Sat 05 Dec, night → Sun 06 Dec, 10:00 | Phase 1 | Repo skeleton, schema, seed dataset |
| Sun 06 Dec, 10:00 → 16:00 | Phase 2 | Backend services + API + tests |
| Sun 06 Dec, 16:00 → 22:00 | Phase 3 | Frontend screens + forms |
| Sun 06 Dec, 22:00 → Mon 07 Dec, 09:00 | Phase 4 | E2E, security, polish, README |
| Mon 07 Dec, 09:00 → 12:00 | Phase 5 | Methodology doc, final checks, freeze |
| Mon 07 Dec, 12:00 → 14:00 | Submission | Tally form, links, buffer for failures |
| Mon 07 Dec, 14:00 → 18:00 | Reserved buffer | Fixes only; no new features |

## Definition of done for the whole assignment

- Whole flow runs end to end on a real sample (REQ-24).
- Database and founder-email note state the real count, sources and verification limits (REQ-21).
- Methodology Google Doc uses the exact nine headings in order (REQ-16).
- No real founder was emailed; mailer defaults off and recipient allowlist enforced (REQ-33).
- Repository contains source, README and no secrets/PDF/resumes (REQ-19, REQ-14).
- Submission form links work (REQ-17).

Verification commands are recorded in [TEST_STRATEGY.md](./TEST_STRATEGY.md) and [PROJECT_STATUS.md](./PROJECT_STATUS.md): `npm run typecheck`, `npm run lint`, `npm test`, `npm run build` (root), with DB-writing integration tests executed against isolated CI PostgreSQL.
