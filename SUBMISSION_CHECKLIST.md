# SUBMISSION_CHECKLIST.md — Proofr deliverables

Deadline: **Monday, 7 December 2026, 6:00 PM IST**; form: `https://tally.so/r/KplXXz` (link from the assignment brief).
Internal freeze: 2026-12-07, 12:00 PM IST. Nothing below is submitted yet.

## Required items

Status legend: **READY** = artifact finished and verified · **DRAFT READY** = content finished, external publishing step pending · **USER ACTION REQUIRED** = only the user can complete it · **NOT DONE** = not finished · **SUBMITTED** = sent in the Tally form.

| # | Item | Requirement | Status | Evidence to attach |
| --- | --- | --- | --- | --- |
| 1 | The tool: hosted link **or** GitHub link with clear setup steps | REQ-17/REQ-18 | READY | `https://github.com/soubhagya-behera/Reachloom` (`main`), README setup verified |
| 2 | GitHub repository with source code and a short README | REQ-19 | READY | Public repository, README present, no secrets tracked |
| 3 | Methodology Google Doc, open to anyone with the link, exact nine headings in order | REQ-16 | DRAFT READY | Draft at [docs/METHODOLOGY_DOC_DRAFT.md](./docs/METHODOLOGY_DOC_DRAFT.md); Google Doc not yet created/shared |
| 4 | Database and founder-email note: how many startups, how sourced, how emails found and checked | REQ-21 | READY | Note below (15 startups / 26 founders / 2 source-confirmed Qubera emails) |
| 5 | Submit tool and Doc as separate links in the Tally form | REQ-17 | USER ACTION REQUIRED | Form confirmation (after creating the Google Doc) |
| 6 | About you: details, portfolio, hours spent, short questions | REQ-23 | USER ACTION REQUIRED | Completed form fields; hours are user-supplied |
| 7 | Optional beyond-the-product ideas | REQ-22 | DRAFT READY | §"Beyond the product (brownie points)" in the methodology draft |

## Quality/evidence checks before submitting

- [x] **Mandatory:** whole flow runs end to end on the real sample (REQ-24): recorded walkthrough trace in `docs/evidence/E2E_API_DETERMINISTIC.md`, `docs/evidence/E2E_API_OLLAMA.md` and `docs/evidence/UI_E2E.md` (real resume, 15 companies).
- [~] Public Mapped homepage/FAQ/product inspection notes and US-resident eligibility restriction documented in [docs/evidence/MAPPED_PUBLIC_INSPECTION.md](./docs/evidence/MAPPED_PUBLIC_INSPECTION.md); **request for an authorized walkthrough alternative to Proofr still pending (user action)** (REQ-03).
- [x] Resume extraction limited to education, past companies, skills and interests; no CV contact details retained (raw CV text is no longer stored; `backend/tests/extraction.test.ts`).
- [x] Founder experience/background fields sourced; no fabricated emails; no `TESTED`/`verified` claim on email evidence.
- [x] Dependency license checks recorded in the register and `NOTICE` before install/reuse.
- [x] Cost-per-1,000 recorded as an explicitly illustrative planning scenario (100–167 hrs; ₹25,000–₹41,667 at an assumed ₹250/hr; ₹0 paid provider) plus measured sample counts — not a measured result: see note below and [DATA_SOURCING.md](./DATA_SOURCING.md#5-cost-methodology-per-1000-founders-measured-inputs).
- [x] No email sent to a real founder (REQ-33): preview-only default, optional SMTP, `TEST_RECIPIENT_EMAIL` allowlist enforced; verified by `backend/tests/workflow.test.ts`.
- [x] No API keys, `.env`, resume or assignment PDF in the repository (REQ-14, REQ-34); verified with `git ls-files`.
- [x] Assignment PDF in `reference/` untouched: 131,756 bytes, SHA-256 `0C862B6E42B092F2032B682942CD4C229B07E094213215EBAE301C1E80DFC6C7` (matches Phase 0 record; gitignored, never committed).
- [x] All nine methodology headings present in the exact required order, including "Beyond the product (brownie points)": [docs/METHODOLOGY_OUTLINE.md](./docs/METHODOLOGY_OUTLINE.md); full draft at [docs/METHODOLOGY_DOC_DRAFT.md](./docs/METHODOLOGY_DOC_DRAFT.md).
- [ ] Joined the Proofr applicants WhatsApp group for updates (REQ-36).
- [x] Actual startup/founder counts recorded: 15 startups, 26 founders, 16 sources, 2 source-confirmed email candidates (Qubera founders only).
- [x] Cost-per-1,000 founders: illustrative scenario with explicit assumptions (minutes/hourly rate are assumptions, not measurements; no paid provider used) ([DATA_SOURCING.md](./DATA_SOURCING.md#5-cost-methodology-per-1000-founders-measured-inputs)).
- [x] Test, typecheck and lint commands actually run with output recorded in [PROJECT_STATUS.md](./PROJECT_STATUS.md) (all pass; DB-writing integration tests run in CI against isolated PostgreSQL only).
- [x] Regenerated UI screenshots + E2E evidence after the P0 correction sprint against the isolated `reachloom_p0_scratch` database (2026-12-06: migrate+seed idempotent, backend suite 36/36, API E2E 13/13 deterministic with 22 extracted facts, Ollama E2E 13/13, browser UI E2E 22/22, 10 screenshots). Original `reachloom` DB untouched; `.env` restored and verified.
- [x] README setup steps verified practically: `npm install` (both packages), env files, `prisma generate`, `migrate deploy` (no pending), idempotent seed (15/26/16/2), backend health `dbConnected:true`, frontend served on 5173. CI additionally performs a clean install + migrate + seed + test + build.
- [x] Repository visibility verified: `PUBLIC` (`https://github.com/soubhagya-behera/Reachloom`).
- [ ] Submission completed before the deadline, with buffer for link failures.

## Database and founder-email note (ready to paste into the Tally form)

> I sourced **15 real Indian startups and 26 founders** by hand (seed-verified counts: 15 startups, 26 founders, 16 evidence sources, **2 stored source-confirmed email candidates**). Sources were the startups' own official about/team pages (for example `https://revrag.ai/about`, `https://qubera.club/team`, `https://rivo.pe/about`), opened and checked individually in [docs/DATASET_VERIFICATION.md](./docs/DATASET_VERIFICATION.md); every startup/founder claim carries a source URL, title, capture date and snippet. No automated bulk scraping and no purchased lists were used, and site terms were respected.
>
> **Email discovery:** I only store an address if a public source actually prints it (`source_confirmed` with provenance). I never pattern-guess `first@domain` addresses and never label anything "verified". Exactly one company in the sample publishes founder addresses — Qubera lists its two founders' addresses on its official site — so those two are stored; for the other 24 founders no source used publishes an address, so none is stored or guessed.
>
> **Verification limits:** syntax checks prove format only; MX checks prove the domain accepts mail, not the mailbox; SMTP probing is unreliable (catch-all domains, greylisting) and can be abusive, so it was not run against founders; a test send to my own configured address only proves my mail path, never a founder's mailbox. Deliverability of any sourced address remains unverified.
>
> **Cost per 1,000 founders (illustrative planning estimate, not a measured result):** at an assumed 6–10 minutes of public-source research per founder, 1,000 founders take roughly **100–167 researcher hours**; at an illustrative **₹250/hour** labour assumption (a planning assumption, not my wage) that is about **₹25,000–₹41,667**, with **₹0** paid contact-provider cost for this free public-source-only workflow and infrastructure/hardware excluded. It scales linearly from the assumed minutes per founder, and actual effort depends on how much public information exists for each founder. I did not time the sample sourcing and bought no provider, so no measured per-1,000 result is claimed.

## Optional deployment path

- [ ] Frontend deployed to Vercel from `frontend/` (stretch only).
- [ ] Express API deployed separately with env-only configuration (stretch only).
- [ ] Hosted demo guarded per [ADR-009](./DECISIONS.md#adr-009--single-user-demo-no-production-authentication) and mailer disabled.
- [ ] If deployment fails or is unavailable, submit the GitHub link — explicitly allowed by the brief.

## Walkthrough readiness (after submission, if invited)

- [ ] Can explain code and decisions ([REQ-30](./docs/REQUIREMENTS_TRACEABILITY.md)).
- [ ] Can demonstrate why a founder was ranked and how the draft is grounded.
- [ ] Can state limitations honestly: small dataset, no verified founder emails, optional AI.
