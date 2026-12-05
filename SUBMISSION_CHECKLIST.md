# SUBMISSION_CHECKLIST.md — Proofr deliverables

Deadline: **Monday, 7 December 2026, 6:00 PM IST**; form: `https://tally.so/r/KplXXz` (link from the assignment brief).
Internal freeze: 2026-12-07, 12:00 PM IST. Nothing below is submitted yet.

## Required items

| # | Item | Requirement | Status | Evidence to attach |
| --- | --- | --- | --- | --- |
| 1 | The tool: hosted link **or** GitHub link with clear setup steps | REQ-17/REQ-18 | NOT DONE | Working URL + README setup steps |
| 2 | GitHub repository with source code and a short README | REQ-19 | NOT DONE | Repository URL, README present, no secrets |
| 3 | Methodology Google Doc, open to anyone with the link, exact nine headings in order | REQ-16 | NOT DONE | Doc URL, heading order verified |
| 4 | Database and founder-email note: how many startups, how sourced, how emails found and checked | REQ-21 | NOT DONE | Actual count, source categories, cost method |
| 5 | Submit tool and Doc as separate links in the Tally form | REQ-17 | NOT DONE | Form confirmation |
| 6 | About you: details, portfolio, hours spent, short questions | REQ-23 | NOT DONE | Completed form fields |
| 7 | Optional beyond-the-product ideas | REQ-22 | NOT DONE | Doc section and/or form note |

## Quality/evidence checks before submitting

- [x] **Mandatory:** whole flow runs end to end on the real sample (REQ-24): recorded walkthrough trace in `docs/evidence/E2E_API_DETERMINISTIC.md`, `docs/evidence/E2E_API_OLLAMA.md` and `docs/evidence/UI_E2E.md` (real resume, 15 companies).
- [~] Public Mapped homepage/FAQ/product inspection notes and US-resident eligibility restriction documented in [docs/evidence/MAPPED_PUBLIC_INSPECTION.md](./docs/evidence/MAPPED_PUBLIC_INSPECTION.md); **request for an authorized walkthrough alternative to Proofr still pending (user action)** (REQ-03).
- [x] Resume extraction limited to education, past companies, skills and interests; no CV contact details retained (raw CV text is no longer stored; `backend/tests/extraction.test.ts`).
- [x] Founder experience/background fields sourced; no fabricated emails; no `TESTED`/`verified` claim on email evidence.
- [x] Dependency license checks recorded in the register and `NOTICE` before install/reuse.
- [ ] Measured cost-per-1,000 calculation recorded with assumptions and cited inputs.
- [x] No email sent to a real founder (REQ-33): preview-only default, optional SMTP, `TEST_RECIPIENT_EMAIL` allowlist enforced; verified by `backend/tests/workflow.test.ts`.
- [x] No API keys, `.env`, resume or assignment PDF in the repository (REQ-14, REQ-34); verified with `git ls-files`.
- [ ] Assignment PDF in `reference/` untouched (byte size and path unchanged).
- [x] All nine methodology headings present in the exact required order, including "Beyond the product (brownie points)": [docs/METHODOLOGY_OUTLINE.md](./docs/METHODOLOGY_OUTLINE.md); full draft at [docs/METHODOLOGY_DOC_DRAFT.md](./docs/METHODOLOGY_DOC_DRAFT.md).
- [ ] Joined the Proofr applicants WhatsApp group for updates (REQ-36).
- [x] Actual startup/founder counts recorded: 15 startups, 26 founders, 15 sources, 0 email candidates.
- [ ] Cost-per-1,000 founders computed with verified inputs or explicit TBD items ([DATA_SOURCING.md](./DATA_SOURCING.md#5-cost-methodology-per-1000-founders-measured-inputs)).
- [x] Test, typecheck and lint commands actually run with output recorded in [PROJECT_STATUS.md](./PROJECT_STATUS.md) (all pass).
- [ ] README setup steps tested from a clean state.
- [ ] Repository visibility and sharing permissions set so reviewers can open links.
- [ ] Submission completed before the deadline, with buffer for link failures.

## Optional deployment path

- [ ] Frontend deployed to Vercel from `frontend/` (stretch only).
- [ ] Express API deployed separately with env-only configuration (stretch only).
- [ ] Hosted demo guarded per [ADR-009](./DECISIONS.md#adr-009--single-user-demo-no-production-authentication) and mailer disabled.
- [ ] If deployment fails or is unavailable, submit the GitHub link — explicitly allowed by the brief.

## Walkthrough readiness (after submission, if invited)

- [ ] Can explain code and decisions ([REQ-30](./docs/REQUIREMENTS_TRACEABILITY.md)).
- [ ] Can demonstrate why a founder was ranked and how the draft is grounded.
- [ ] Can state limitations honestly: small dataset, no verified founder emails, optional AI.
