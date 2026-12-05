# docs/OPEN_QUESTIONS.md — uncertainties requiring a deliberate decision

Nothing here has been silently resolved. Each item needs an owner decision before it affects implementation; none blocks Phase 0.

## 2026-12-05 dispositions (user approvals)

The original questions and options below are preserved as history. Their resolved dispositions are:

| Question | Disposition |
| --- | --- |
| Q1 | RESOLVED — use public Mapped homepage/FAQ/product information; document the US-resident eligibility restriction; do not bypass it; request an authorized walkthrough alternative from Proofr. Public-inspection notes become REQ-03 evidence. |
| Q2 | RESOLVED — preview-only default; optional local Nodemailer SMTP; only `TEST_RECIPIENT_EMAIL` may receive an actual test message; hosted demo never sends to founders. |
| Q3 | RESOLVED — curated 12–15 real Indian startups across multiple sectors, sourced from official pages, public founder profiles and credible interviews/announcements, with per-fact provenance. |
| Q4 | RESOLVED — source-backed email addresses only; no fabrication or guessed patterns; no `TESTED` or `verified` claim. |
| Q5 | RESOLVED — isolated anonymous demo sessions with server-side session scoping; public sample data read-only. Supersedes the shared-token idea in ADR-009. |
| Q6 | RESOLVED — Ollama optional and local-only; no blind model download; deterministic fallback and labelled generation mode. Verified 2026-12-05: Ollama 0.40.21, existing `llama3.2:1b` (1.3 GB), localhost API reachable, basic/JSON/rewrite tests passed, missing-model 404 and timeout handled, both `template` and `ollama_polished` modes exercised. Enabled only in ignored local `.env`; CI/examples default off. |
| Q7 | RESOLVED — Vercel frontend candidate, separate Express API (Render fallback), Neon PostgreSQL candidate; GitHub link remains the guaranteed submission path. |
| Q8 | RESOLVED for planning — deadline schedule adopted; exact hours remain UNVERIFIED and must be supplied by the user in the form (no invented figure). |
| Q9 | OPEN EXTERNAL FOLLOW-UP — user to create the Google Doc with "anyone with the link" sharing before submission; heading order is fixed. |

Remaining external follow-ups: the authorized Mapped-walkthrough request, the hours figure, and Google Doc link sharing. None blocks Phase 1.

## Q1: Is the reference tool mpped.com or Mapped, and was the walkthrough completed?

- **Question:** the brief says "mpped.com" in the header and "Mapped" throughout section 3. Are these the same tool, and has the user already signed up and clicked through every screen as the brief requests?
- **Why it matters:** REQ-03 asks for a walkthrough and an explanation; we must not claim it happened if it did not.
- **Options:** (a) treat as one reference tool and complete the free walkthrough manually; (b) clarify with Proofr in the applicants group.
- **Recommendation `[REC]`:** (a), record observations in the methodology doc as first-person findings.
- **Status:** UNRESOLVED; owner: user.

## Q2: What is the user's own address for test delivery, and is SMTP available?

- **Question:** `TEST_RECIPIENT` must be the user's own address. What is it, and will optional SMTP credentials be provided locally?
- **Why it matters:** required for the test-send step; no address or credential is invented in this repository.
- **Options:** (a) real SMTP via env vars before submission; (b) "preview only" test send rendered in the UI with no network call and documented as such.
- **Recommendation `[REC]`:** (a) if easy, otherwise (b) — the brief says a test send to yourself is enough, and honesty about the mode matters more than actual delivery.
- **Status:** UNRESOLVED; owner: user; needed by Phase 4.

## Q3: What is the exact selection criterion for the seed database?

- **Question:** "startups in India that you would want to work at" is subjective. Which sectors/stages/locations define the pool?
- **Current interpretation `[INF]`:** early-stage consumer AI, career-tech and developer-tools startups in India with publicly visible founders.
- **Options:** accept interpretation / prefer a different sector or city / include only startups the user personally admires.
- **Status:** UNRESOLVED; owner: user; needed by Phase 1.

## Q4: Should public founder names and pattern-inferred email candidates be committed to the repository?

- **Question:** seed data may include public founder names and inferred address patterns. Committed email strings could be mistaken for verified contacts.
- **Options:** (a) commit names + sources, omit email strings and derive patterns at runtime; (b) commit candidates explicitly labelled `pattern_inferred` in data and UI.
- **Recommendation `[REC]`:** (a) for the deadline; document the method with examples that use example domains.
- **Status:** UNRESOLVED; owner: user; needed by Phase 1.

## Q5: Should the hosted demo have any access control?

- **Question:** if a hosted URL is published, should mutating routes be protected by `ADMIN_TOKEN`?
- **Context:** [ADR-009](../DECISIONS.md#adr-009--single-user-demo-no-production-authentication) proposes a single operator token, not real accounts.
- **Options:** (a) token when deployed, none locally; (b) no auth at all if only a GitHub link is submitted.
- **Status:** UNRESOLVED; owner: user; needed only if deploying.

## Q6: Is Ollama available locally, and which model would be used?

- **Question:** is a local Ollama runtime and an appropriately licensed model available before Phase 2?
- **Why it matters:** affects which mode the methodology doc can honestly claim was used.
- **Status:** UNRESOLVED; owner: user; fallback already specified in [AI_STRATEGY.md](../AI_STRATEGY.md).

## Q7: Which hosting is actually available?

- **Question:** hosted PostgreSQL, a Node host for Express, and a Vercel account — available or not?
- **Why it matters:** determines whether a hosted link is possible; GitHub setup steps are the guaranteed fallback.
- **Status:** UNRESOLVED; owner: user; needed by Phase 5.

## Q8: How many hours can the user actually spend before the deadline?

- **Question:** the brief has no hour cap, but the real window is roughly Sat evening → Mon 6 PM IST.
- **Why it matters:** drives de-scope order in [DEVELOPMENT.md](../DEVELOPMENT.md) and the hours figure in the form.
- **Status:** UNRESOLVED; owner: user.

## Q9: Who owns the methodology Google Doc and what are its sharing permissions?

- **Question:** "open to anyone with the link" must be verified, not assumed.
- **Status:** UNRESOLVED; owner: user; needed by Phase 5.

## Rule

If an unresolved question materially changes a requirement, update [docs/REQUIREMENTS_TRACEABILITY.md](./REQUIREMENTS_TRACEABILITY.md) and [DECISIONS.md](../DECISIONS.md) in the same change as the decision. Do not record a decision as approved without the user's word.
