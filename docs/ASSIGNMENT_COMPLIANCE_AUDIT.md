# docs/ASSIGNMENT_COMPLIANCE_AUDIT.md — strict engineering and assignment audit

Date: 2026-12-05. Auditor: OpenCode acting as Staff/Principal engineer and security reviewer.
Source of truth: `reference/Proofr - Tech Internship Assignment Brief.pdf`, 5 pages, SHA-256 `0C862B6E42B092F2032B682942CD4C229B07E094213215EBAE301C1E80DFC6C7` (unchanged during this audit).
Scope: documentation and design only. **No implementation code was created or modified during the audit.**

## 2026-12-05 approval dispositions

The original audit findings below are preserved. The user approved the remaining decisions and authorized Phase 1. Dispositions:

| Finding / decision | Approved disposition | Evidence location |
| --- | --- | --- |
| F-1 E2E marked stretch | **Corrected** — real-sample end-to-end walkthrough is mandatory; Playwright optional tooling | `DEVELOPMENT.md`, `TEST_STRATEGY.md`, `SUBMISSION_CHECKLIST.md`, `docs/REQUIREMENTS_TRACEABILITY.md` |
| F-2 REQ-03 walkthrough | **Corrected** — public Mapped homepage/FAQ/product inspection notes; document the US-resident eligibility restriction, do not bypass it, request an authorized walkthrough alternative from Proofr | `docs/METHODOLOGY_OUTLINE.md` §Approach, `docs/OPEN_QUESTIONS.md` Q1 |
| F-3 `tested` email tier | **Corrected** — removed; source-backed addresses only; no fabricated addresses; no mailbox-verification claim from syntax/MX | `DATA_MODEL.md`, `DATA_SOURCING.md`, `ADR-018` |
| F-4 CV extraction scope | **Corrected** — limited to education, past companies, skills, interests; no contact details retained | `AI_STRATEGY.md`, `DATA_SOURCING.md` |
| F-5 founder experience | **Corrected** — sourced `experience` and `background` fields added to Founder model/API/UI spec | `DATA_MODEL.md`, `API_CONTRACT.md`, `UX_SPEC.md` |
| F-6 cost methodology | **Corrected** — measured-input table added; final values to be filled from the real sample | `DATA_SOURCING.md` §5 |
| F-7 low-priority gaps | **Corrected** — exact ninth heading "Beyond the product (brownie points)", WhatsApp checklist item, hours log status, stale Phase 0 wording | `docs/METHODOLOGY_OUTLINE.md`, `SUBMISSION_CHECKLIST.md`, `PROJECT_STATUS.md`, `DEVELOPMENT.md` |
| Q2 email sending | Preview-only default; optional local Nodemailer; only `TEST_RECIPIENT_EMAIL` may receive an actual test; hosted demo never sends to founders | `ADR-016`, `SECURITY.md` |
| Q3/Q4 dataset and email | 12–15 real multi-sector startups with provenance; source-backed emails only | `ADR-017`, `ADR-018`, `DATA_SOURCING.md` |
| Q5 hosted demo | Isolated anonymous demo sessions; public seed data read-only | `ADR-019`, `SECURITY.md`, `DATA_MODEL.md` |
| Q6 AI | Ollama optional, local-only; check install/resources; no blind model download; deterministic fallback and labelled mode | `ADR-020`, `AI_STRATEGY.md` |
| Q7 hosting | Vercel frontend, separate Express (Render fallback), Neon PostgreSQL candidate; no secrets or persistent local files | `ADR-022`, `ARCHITECTURE.md` |
| License gate | License checks mandatory before install/reuse; register + NOTICE evidence | `OPEN_SOURCE_POLICY.md`, `docs/OPEN_SOURCE_REGISTER.md` |

Mapped eligibility detail: the publicly available Mapped homepage/FAQ/product information states a **US-resident eligibility restriction** for signup. Reachloom will not bypass that restriction, will not copy Mapped's implementation, and will request an authorized walkthrough alternative from Proofr. REQ-03 evidence is therefore public-inspection notes plus the restriction note plus the request — never a claimed account walkthrough.

## 1. Audit method and evidence

- Re-extracted all five pages individually with `pdftotext -f N -l N -layout` into `C:\Users\Asus\AppData\Local\Temp\opencode\audit-page-{1..5}.txt` and read every line; PDF hash re-checked before and after.
- Re-read all 19 Markdown documents: 15 root files and 4 files under `docs/`.
- Cross-checked every REQ-01…REQ-36 row in [docs/REQUIREMENTS_TRACEABILITY.md](./REQUIREMENTS_TRACEABILITY.md) against the PDF's exact wording, including both tables (p2–p3, p4–p5).
- Evaluated the proposed solution, not merely the presence of a mention: a requirement is **not** marked compliant because a document contains its ID. No implementation exists, so no requirement is marked `COMPLIANT`.

### Status vocabulary

| Status | Meaning |
| --- | --- |
| `PLANNED` | Design satisfies the requirement; implementation and evidence still pending |
| `PLANNED — PARTIAL` | Design covers only part of the exact wording or introduces an inconsistency |
| `PLANNED — GAP` | A planned control or acceptance criterion is missing or wrongly optional |
| `DECISION REQUIRED` | Cannot be resolved without the user's answer |
| `DOCUMENTED ONLY` | Documentation artifact produced; final external artifact (Google Doc/form) pending |
| `NOT YET EVALUABLE` | Applies after submission or to a future round |

## 2. Per-requirement audit

| ID | Exact reference | Assignment wording / faithful short summary | Corresponding document | Planned implementation | Verification method | Status | Gap and corrective action |
| --- | --- | --- | --- | --- | --- | --- | --- |
| REQ-01 | p1 header; p2 §3 | "Build a cold-emailing tool of your own, with mpped.com as a reference tool." | [README.md](../README.md), [ARCHITECTURE.md](../ARCHITECTURE.md) | Original React SPA + Express API; no copied code/assets | Repo inspection + E2E on real sample | `PLANNED — GAP` | Inherits the E2E-optional defect in REQ-24. Corrective: make the end-to-end walkthrough mandatory before submission. |
| REQ-02 | p2 §3 | "A user adds their background, the tool finds the right people… ranks them… writes a personalised cold email… The user reviews the email and sends it." | [ARCHITECTURE.md](../ARCHITECTURE.md), [DEVELOPMENT.md](../DEVELOPMENT.md) | Five-screen workflow; send limited to test recipient per p3 | E2E trace | `PLANNED — GAP` | Same E2E defect. Also "sends it" must be honestly narrowed to test send; docs do this in REQ-07. Corrective: mandatory E2E and explicit limitation note. |
| REQ-03 | p2 §3 | "Go to Mapped, sign up and use it. Try it out. Click through every screen and understand the whole flow. Then create something similar… and explain how you would go about it." | [METHODOLOGY_OUTLINE.md](./METHODOLOGY_OUTLINE.md) §Approach, [OPEN_QUESTIONS.md](./OPEN_QUESTIONS.md#q1-is-the-reference-tool-mppedcom-or-mapped-and-was-the-walkthrough-completed) | Manual free signup and screen-by-screen notes written into §Approach | Traceability currently says "Manual heading check" | `DECISION REQUIRED / PLANNED — GAP` | No evidence criterion verifies the walkthrough; heading check is insufficient. Corrective: add walkthrough notes/screenshots or a dated user attestation to traceability and the submission checklist; do not claim completion without it. |
| REQ-04 | p2 §3 table, "Add your background" | "The user uploads a CV or adds a profile and a few answers. The tool extracts… education, past companies, skills, interests." | [API_CONTRACT.md](../API_CONTRACT.md#post-profileresume), [AI_STRATEGY.md](../AI_STRATEGY.md#1-resume-extraction) | PDF upload + manual form; confidence-scored extraction; user confirms facts | Upload/extraction unit + API tests | `PLANNED — PARTIAL` | [AI_STRATEGY.md](../AI_STRATEGY.md) line 10 also extracts "emails, phone-like strings" from the CV, which are not among the four required categories and conflict with PII minimization in [SECURITY.md](../SECURITY.md). Corrective: restrict CV extraction to education, experience, skills, interests; do not persist contact details. |
| REQ-05 | p2 §3 table, "Find the right people" | "A ranked list of people, with role, company and the reason each one is relevant to this user." | [API_CONTRACT.md](../API_CONTRACT.md#get-matchesprofileiduuidlimit20page1), [AI_STRATEGY.md](../AI_STRATEGY.md#2-matching-and-ranking) | `GET /matches` returns founderName, role, startupName, score, reasons | Deterministic ranking test + API test | `PLANNED` | No blocker. Acceptance test should assert every item has a non-empty `reasons[]` (TEST_STRATEGY case 2 already does). |
| REQ-06 | p2 §3 table, "Profile view" | "A view of each person: their experience and background." | [API_CONTRACT.md](../API_CONTRACT.md#get-foundersfounderid), [DATA_MODEL.md](../DATA_MODEL.md#founder), [UX_SPEC.md](../UX_SPEC.md) | Founder detail page with `bio`, role, sector, evidence | API + component tests | `PLANNED — PARTIAL` | `Founder` has only a free-text `bio`; no explicit experience/background structure or section is planned, so the exact wording is only partly met. Corrective: add a sourced `experience`/`background` field to Founder, API response and profile view, or explicitly justify bio-only as a limitation. |
| REQ-07 | p2–p3 §3 table; p5 §7 | "A short personalised email… The user reviews and edits it, then sends it. Do not send to real people… A test send to yourself is enough." | [API_CONTRACT.md](../API_CONTRACT.md#post-draftsdraftidtest-send), [SECURITY.md](../SECURITY.md) | Grounded draft → editable subject/body → recipient-allowlisted test send | Grounding tests + 403 refusal tests | `PLANNED — DECISION REQUIRED` | Q2 is unresolved: real SMTP self-send vs preview-only. Preview-only is not literally a send and must be raised as a documented deviation. Corrective: decide Q2 and label the actual mode honestly in UI and methodology. |
| REQ-08 | p3 §3 table, "Track outreach" | "A simple way to see who was contacted and what happened next." | [DATA_MODEL.md](../DATA_MODEL.md#outreachevent), [UX_SPEC.md](../UX_SPEC.md) | Append-only events + timeline; five states | State transition tests | `PLANNED` | `contacted`/`replied` are manually entered; UI must not imply an automated real send. Corrective: label them "manually recorded" in UX copy. |
| REQ-09 | p3 §3, "One change from Mapped" | "Build your own database of startups in India that you would want to work at… Source it yourself." | [DATA_SOURCING.md](../DATA_SOURCING.md#1-selection-principle), [DATA_MODEL.md](../DATA_MODEL.md#startup) | Curated 10–30 real startups with evidence rows | Seed idempotence + provenance check | `DECISION REQUIRED` | Q3 (selection criteria) and Q4 (commit founder emails or not) block the seed content. Corrective: answer Q3/Q4 before writing seed data. |
| REQ-10 | p3 §3 | "Explain how you would find the founder emails, how you would check that they work, and what that would cost per 1,000 founders. A working approach on a real sample matters more than a big database." | [DATA_SOURCING.md](../DATA_SOURCING.md#4-founder-email-discovery--proposed-method) | Evidence tiers, syntax/MX limits, cost formula | Tier-labelling tests + note review | `PLANNED — PARTIAL` | (a) `tested` status on `FounderEmailCandidate` implies a founder address was tested, contradicting "never send to founders"; (b) cost section has a formula but no concrete estimate. Corrective: remove/rename `tested` on candidates; produce a clearly-assumed per-1,000 estimate with cited inputs before submission. |
| REQ-11 | p3 §3, "How to build it" | "No API keys needed. Use open-source models or free tools only, and build it as frugally as possible." | [AI_STRATEGY.md](../AI_STRATEGY.md), [docs/OPEN_SOURCE_REGISTER.md](./OPEN_SOURCE_REGISTER.md) | Deterministic core; optional local Ollama; no paid APIs; optional SMTP/DB credentials only | Fallback test with `OLLAMA_ENABLED=false`; config review | `PLANNED` | License checks are pending (ADR-006 PROPOSED). Corrective: inspect `pdfjs-dist` and other LICENSE files before install; keep manual-entry fallback if unavailable. |
| REQ-12 | p3 §3 | "Use any AI coding tools, frameworks and hosting you like. We encourage AI tools." | [DECISIONS.md](../DECISIONS.md), [METHODOLOGY_OUTLINE.md](./METHODOLOGY_OUTLINE.md) §Tools and AI used | AI-assisted development; optional local inference | Methodology review | `PLANNED` | No blocker. Actual tools used must be recorded honestly at submission, not assumed. |
| REQ-13 | p1 header; p3 §3; p5 §8 | "Submit by Monday, 7 December 2026, 6 PM IST"; "no hour cap" | [DEVELOPMENT.md](../DEVELOPMENT.md) | Internal freeze 12:00 PM IST; submission 12:00–14:00 | Deadline check | `PLANNED` | Deadline consistent in all docs. Hours not tracked (see REQ-23). |
| REQ-14 | p3 §3 | "Never put API keys in your repository." | [SECURITY.md](../SECURITY.md), [OPEN_SOURCE_POLICY.md](../OPEN_SOURCE_POLICY.md) | `.gitignore`, env example, env-only secrets at Phase 1 | Repo scan/manual check | `PLANNED` | `.gitignore` does not exist yet because Phase 1 has not started. Corrective: create it as the first Phase 1 artifact. |
| REQ-15 | p3 §3, "UI/UX" | "A strong UI/UX in the spirit of the reference tool earns brownie points. If yours is simpler, that does not matter right now. The core is a tool that works." | [UX_SPEC.md](../UX_SPEC.md) | Token-based responsive SPA; working flow before polish | Frontend tests + walkthrough | `PLANNED` | Correctly treated as bonus, not a gate. No blocker. |
| REQ-16 | p3–p4 §4 | "Write a separate Google Doc, open to anyone with the link. Use these headings, in this order." | [METHODOLOGY_OUTLINE.md](./METHODOLOGY_OUTLINE.md) | Fill outline into a Google Doc with link sharing | Heading-order check | `DOCUMENTED ONLY` | Nine headings present and ordered, but the PDF prints the ninth as "Beyond the product (brownie points)"; the outline follows the user instruction "Beyond the product". Corrective: confirm exact heading text; prefer the PDF's full string to be safe. |
| REQ-17 | p4 §5 | "Submit the tool and the Doc as separate links, in the form" | [SUBMISSION_CHECKLIST.md](../SUBMISSION_CHECKLIST.md) | Two links entered in Tally | Form confirmation | `PLANNED` | No blocker. |
| REQ-18 | p4 §5 table | "The tool: A hosted link, or a GitHub link with clear setup steps. Any platform is fine." | [README.md](../README.md), [DECISIONS.md](../DECISIONS.md#adr-012--github-link-is-the-primary-submission-deployment-is-stretch) | GitHub link with tested setup steps; deployment optional | Clean setup run | `PLANNED` | Correct fallback. "Any platform is fine" means our Vercel preference imposes no requirement. |
| REQ-19 | p4 §5 table | "GitHub repository: Your source code with a short README." | [README.md](../README.md) | Repository created by user; short README | Repo inspection | `PLANNED` | Repository does not exist yet; user will create it. No blocker. |
| REQ-20 | p4 §5 table | "Methodology Doc: A Google Doc link, open to anyone with the link." | [SUBMISSION_CHECKLIST.md](../SUBMISSION_CHECKLIST.md) | Link sharing set to anyone-with-link | Open link while logged out | `PLANNED` | Q9 unresolved; verify rather than assume. |
| REQ-21 | p4 §5 table | "A short note in the form: how many startups, how sourced, and how you would find and check founder emails." | [DATA_SOURCING.md](../DATA_SOURCING.md#6-submission-note-inputs) | Form note with real counts and sources | Filled-note review | `PLANNED — PARTIAL` | Counts are targets, not actual; email-check wording inherits the `tested` contradiction. Corrective: fill real counts and resolve REQ-10 gap before form submission. |
| REQ-22 | p4 §5 table | "Optional: beyond the product — your ideas for going further, if you did not cover them fully in the Doc." | [METHODOLOGY_OUTLINE.md](./METHODOLOGY_OUTLINE.md) §Beyond the product | Doc section; optional form note | N/A | `PLANNED` | Correctly marked optional in the form; the Doc heading itself remains mandatory. |
| REQ-23 | p4 §5 table | "About you: your details, portfolio, hours spent, and a few short questions." | [SUBMISSION_CHECKLIST.md](../SUBMISSION_CHECKLIST.md) | Form fields completed by user | N/A | `PLANNED — PARTIAL` | No hours log exists, so "hours spent" would be guessed. Corrective: record a simple hours log in [PROJECT_STATUS.md](../PROJECT_STATUS.md) starting with this audit. |
| REQ-24 | p4–p5 §6 | "A working tool: Does the whole flow run end to end on a real sample?" | [TEST_STRATEGY.md](../TEST_STRATEGY.md), [docs/REQUIREMENTS_TRACEABILITY.md](./REQUIREMENTS_TRACEABILITY.md) | E2E on the curated real dataset (not synthetic fixtures) | E2E test output or recorded manual walkthrough | `PLANNED — GAP` | **Critical:** [TEST_STRATEGY.md](../TEST_STRATEGY.md) marks E2E as "Playwright (stretch)" and [docs/OPEN_SOURCE_REGISTER.md](./OPEN_SOURCE_REGISTER.md) labels it "Stretch E2E"; G3 says "seeded sample" without requiring real sourced data. Corrective: make the walkthrough mandatory (tooling optional), require the real seed, and add explicit evidence to G3/G5. |
| REQ-25 | p5 §6 | "Judgment: clear thinking, honest trade-offs, sensible choices." | [METHODOLOGY_OUTLINE.md](./METHODOLOGY_OUTLINE.md), [DECISIONS.md](../DECISIONS.md) | Methodology doc written from evidence | Doc review by evaluator | `NOT YET EVALUABLE` | Depends on final doc; outline prompts trade-offs explicitly. |
| REQ-26 | p5 §6 | "Data and founder emails: quality of your database and credibility of your founder-email approach." | [DATA_SOURCING.md](../DATA_SOURCING.md), [DATA_MODEL.md](../DATA_MODEL.md#evidencesource) | Evidence-backed seed; tiered email claims | Seed counts + evidence checks | `PLANNED — PARTIAL` | "Quality" is not operationalised. Corrective: define minimum evidence per startup/founder (source URL, capture date, sourced role/sector) and assert it in a test before submission. |
| REQ-27 | p5 §6 | "Engineering and frugality: how cleanly and cheaply you built it." | [ARCHITECTURE.md](../ARCHITECTURE.md), [TEST_STRATEGY.md](../TEST_STRATEGY.md) | Thin controllers, services, Zod, tests, no paid services | Typecheck/lint/test output + cost note | `PLANNED` | Commands do not exist yet; no claim of quality is made. Corrective: record actual command output at G4. |
| REQ-28 | p5 §6 | "Product thinking: brownie points for going beyond Mapped." | [METHODOLOGY_OUTLINE.md](./METHODOLOGY_OUTLINE.md) §Beyond the product | Future-ideas section, clearly not implemented | N/A | `PLANNED` | Correctly bonus. |
| REQ-29 | p5 §6 | "UI/UX: brownie points for a strong UI/UX." | [UX_SPEC.md](../UX_SPEC.md) | Designed UI with states and accessibility | Frontend tests + walkthrough | `PLANNED` | Correctly bonus. |
| REQ-30 | p5 §6 | "Shortlisted candidates will be invited to a walkthrough. You should be able to explain your code and your decisions." | [DECISIONS.md](../DECISIONS.md), [ARCHITECTURE.md](../ARCHITECTURE.md) | ADRs and diagrams as explanation aids | Self-review | `NOT YET EVALUABLE` | Post-submission; cannot be verified now. |
| REQ-31 | p5 §7 | "Build your own version. Do not copy any tool." | [OPEN_SOURCE_POLICY.md](../OPEN_SOURCE_POLICY.md) | Independent implementation; PDF preserved | Repo inspection | `PLANNED` | No copying planned; reference PDF hash unchanged. |
| REQ-32 | p5 §7 | "Respect the terms of every site and API you use. Do not scrape against a site's rules." | [DATA_SOURCING.md](../DATA_SOURCING.md#2-permitted-source-categories) | Manual, attributable sourcing only | Source log review | `PLANNED` | No blocker; must remain manual at Phase 1. |
| REQ-33 | p5 §7 | "Do not email real founders from your tool during the assignment." | [SECURITY.md](../SECURITY.md), [API_CONTRACT.md](../API_CONTRACT.md#post-draftsdraftidtest-send) | Mailer off by default; strict recipient allowlist | Refusal tests | `PLANNED` | Control is well specified; shares the `tested`-tier naming defect from REQ-10. |
| REQ-34 | p5 §7 | "The work must be your own." | [OPEN_SOURCE_POLICY.md](../OPEN_SOURCE_POLICY.md) | Human-reviewed AI-assisted work; license attribution | Commit review | `PLANNED` | No blocker. |
| REQ-35 | p5 §7 | "Do your best… figure things out, build quickly and ship." | [DEVELOPMENT.md](../DEVELOPMENT.md) | Time-boxed phases with de-scope triggers | Phase gates | `PLANNED` | No blocker. |
| REQ-36 | p5 §8 | "Submit by… 6 PM IST: https://tally.so/r/KplXXz. Join the WhatsApp group for updates." | [SUBMISSION_CHECKLIST.md](../SUBMISSION_CHECKLIST.md) | Tally form + WhatsApp group | Form confirmation | `PLANNED — PARTIAL` | WhatsApp join is in traceability but missing from the submission checklist. Corrective: add an explicit checklist item. |

### Findings that are not visible in the table

- **F-1 (critical):** E2E is the evaluator's first criterion (p5 §6) yet is labelled stretch in two documents. This is an incorrectly-marked-optional requirement, not a tooling preference.
- **F-2 (critical):** REQ-03 acceptance evidence substitutes a heading check for a required hands-on walkthrough.
- **F-3 (high):** `tested` on a founder email candidate conflates a self-test with founder-address deliverability.
- **F-4 (medium):** CV extraction mentions emails/phone numbers, exceeding the four required fact categories and increasing PII.
- **F-5 (medium):** Founder "experience and background" is modelled as a single `bio`, only partly satisfying REQ-06.
- **F-6 (medium):** Cost-per-1,000 is formula-only; a concrete, assumption-labelled estimate is needed for REQ-10/REQ-21.
- **F-7 (low):** "Beyond the product (brownie points)" heading text, WhatsApp checklist item, hours log, and "quality of database" definition are missing or underspecified.
- **F-8 (low):** [DEVELOPMENT.md](../DEVELOPMENT.md) §"Phase 0 — Specification baseline (current)" is stale now that [PROJECT_STATUS.md](../PROJECT_STATUS.md) marks Phase 0 complete; wording should be "completed" to avoid confusion.

## 3. Technology stack audit

The PDF itself imposes **no** specific framework or language: "Use any AI coding tools, frameworks and hosting you like" (p3 §3). The fixed stack is therefore a user constraint, not a Proofr requirement.

| Layer | Planned | Assignment impact | Verdict |
| --- | --- | --- | --- |
| React + Vite + TS strict | Frontend | Supports UI/UX bonus and working flow; no SSR needed | Satisfies user direction; no conflict with PDF |
| Tailwind + selective shadcn/ui | Styling | Supports brownie-point UI without blocking core | Satisfies; license checks pending |
| React Router + TanStack Query + React Hook Form + Zod + Lucide | Client state/forms | Supports review/edit workflow and validation | Satisfies |
| Node.js + Express + TS strict + REST + Zod + centralized errors | Backend | Keeps Express distinct as required by user; thin controllers | Satisfies |
| PostgreSQL + Prisma + migrations | Persistence | Supports provenance, constraints, outreach states | Satisfies; local DB acceptable |
| Ollama optional, deterministic fallback | AI | Satisfies "no API keys needed", "open-source models or free tools only", frugality | Satisfies by design; see §5 |
| Nodemailer optional | Email | Supports "test send to yourself is enough" and "do not email real founders" | Satisfies only after Q2 decision |
| `pdfjs-dist` open-source extraction | Resume | Satisfies "open-source PDF text extraction" | Satisfies pending license verification |

No paid AI API, mandatory key, or proprietary implementation is planned. GitHub-submission path is explicitly allowed by p4 §5.

## 4. Is Python genuinely needed?

**No.** Python is present only as a development/verification convenience:

- `pypdf` was used to count and inspect the five PDF pages; `pdftotext` (Git for Windows) produced the per-page text. Neither is part of the product.
- The application's resume path is Node-side `pdfjs-dist`, so the hosted Express app has no Python runtime requirement.
- The manual-entry fallback exists for text-less PDFs, so no OCR/Python dependency is needed.
- Adding a Python subprocess at runtime would create a deployment dependency on a second runtime, complicate a separate Express host, and increase frugality risk. It is rejected by [ADR-006](../DECISIONS.md#adr-006--pdf-extraction-in-node-with-an-open-source-library).
- If `pdfjs-dist` fails license verification or proves unreliable, keep manual entry as the fallback rather than making Python mandatory.

## 5. Ollama: local and hosted implications

| Aspect | Local Ollama | Hosted Ollama / hosted model endpoint |
| --- | --- | --- |
| Keys | None required | Typically needs an endpoint, account or token; risks conflicting with "no API keys needed" if mandatory |
| Deployment | Separate process on `127.0.0.1:11434`; model download (large), CPU/GPU resources, startup time | Remote dependency, egress, latency, rate limits, possible cost |
| Privacy | CV text and founder snippets stay local | Sends personal profile text off-host; would require explicit consent and disclosure |
| Licensing | Ollama code license presumed permissive but unverified; **model weights have separate licenses** | Same model-license issue plus provider terms |
| Reliability | Can be absent; must time out and fall back | Adds another external failure path |
| Assignment fit | Good as optional polish; must never be required | Out of deadline scope; not planned |

Conclusion: keep Ollama **local, optional, default-off** (`OLLAMA_ENABLED=false`). A hosted Ollama endpoint is not planned and must not become mandatory. ADR-005 and [AI_STRATEGY.md](../AI_STRATEGY.md#5-local-inference-configuration-all-optional) already ensure deterministic behaviour is authoritative. `OLLAMA_MODEL` remains unset until a local model is actually verified; no model name or output is claimed.

## 6. Can the hosted application operate without Ollama?

**Yes.** All required functionality has a non-AI path:

- Profile creation and PDF text extraction: deterministic.
- Matching: deterministic weighted scorer `deterministic-v1`, score and reasons computed without a model.
- Drafts: template mode with grounding IDs; `mode: template`.
- Editing, test-send allowlist, outreach events: independent of AI.
- `/health` reports `aiMode: "deterministic"` when disabled.
- Ollama failures (unavailable, timeout, invalid JSON) degrade to template output; no request fails because of AI.

Verified by design in [AI_STRATEGY.md](../AI_STRATEGY.md#what-can-work-entirely-without-ai), [API_CONTRACT.md](../API_CONTRACT.md#post-draftsgenerate), [ARCHITECTURE.md](../ARCHITECTURE.md#failure-paths) and the mandatory fallback test case 3 in [TEST_STRATEGY.md](../TEST_STRATEGY.md#key-test-cases). The only caveat is Q2: actual test delivery still depends on SMTP availability, not on Ollama.

## 7. Vercel deployment architecture review

The proposed topology ([ARCHITECTURE.md](../ARCHITECTURE.md#deployment-topology)) is Vercel for the static React SPA plus a **separate** Express host and separate PostgreSQL. This is correct in spirit but the following limitations must be stated:

1. **Express cannot simply be "deployed to Vercel" as a long-lived server** without adapting it to serverless functions; the plan already says separate host, which is the safer choice.
2. **Vite env vars are build-time and public.** Any `VITE_*` variable (e.g., API base URL) is embedded in the browser bundle. Only non-secret values may use that prefix; SMTP, DB and `ADMIN_TOKEN` must live only on the Express host. This is not explicitly documented in [SECURITY.md](../SECURITY.md) — add it.
3. **SPA routing** needs a rewrite to `index.html` on Vercel for direct links to `/founders/:id` and `/outreach`.
4. **CORS and two origins:** browser → separate API host requires explicit allowed origin and preflight handling for JSON and multipart uploads.
5. **Cold starts / plan limits:** a hosted Express service on a free tier may sleep; first request can be slow or fail. Not suitable for guaranteed demo uptime; GitHub link remains the reliable submission.
6. **No persistent filesystem:** acceptable because the design discards uploaded CVs and stores extracted facts in Postgres; any temp file must be in memory or cleaned up.
7. **Secrets and token:** if deployed, `ADMIN_TOKEN` must be set (Q5) and the mailer disabled unless explicitly configured.
8. **Database connectivity:** hosted Postgres credentials belong only in the API host's environment; local Postgres is acceptable for a reproducible GitHub setup.
9. **Cost:** hosting costs are unverified; must be copied from provider pricing pages or left TBD, never invented.

None of these invalidate the plan; they must be documented before claiming a hosted demo.

## 8. Review of unresolved decisions (OPEN_QUESTIONS.md)

All nine questions remain UNRESOLVED, which is accurate. Audit assessment:

| Question | Audit assessment | Blocks |
| --- | --- | --- |
| Q1 reference tool / walkthrough | Directly affects REQ-03 acceptance evidence; must be answered with a dated walkthrough record | Submission evidence |
| Q2 test recipient / SMTP | Determines whether REQ-07's "test send" is real or preview; affects honesty claim | Phase 4 |
| Q3 seed criteria | Blocks REQ-09 dataset content | Phase 1 |
| Q4 commit inferred founder emails | Blocks seed content and affects REQ-10/REQ-33 credibility | Phase 1 |
| Q5 hosted access control | Only if publishing a hosted demo; affects SECURITY/API config | Phase 5 |
| Q6 Ollama availability/model | Affects what Tools and AI used can honestly claim; fallback exists | Phase 2 (non-blocking) |
| Q7 hosting availability | Determines whether a hosted link is possible; GitHub fallback accepted | Phase 5 |
| Q8 hours available | Affects de-scope timing and REQ-23 hours figure | Schedule |
| Q9 Google Doc owner/sharing | Affects REQ-16/REQ-20 "open to anyone with the link" | Phase 5 |

New audit-generated decisions are listed below as A-1…A-5.

## 9. Corrective action register (do not start Phase 1 until P0 items are approved)

| ID | Priority | Action | Documents to update | Owner |
| --- | --- | --- | --- | --- |
| A-1 | P0 | Make the end-to-end real-sample walkthrough mandatory; Playwright optional only; G3/G5 require real seeded data | `TEST_STRATEGY.md`, `REQUIREMENTS_TRACEABILITY.md`, `OPEN_SOURCE_REGISTER.md`, `SUBMISSION_CHECKLIST.md` | User approval, then docs owner |
| A-2 | P0 | Add explicit walkthrough evidence for REQ-03; remove "heading check" as sufficient proof | `REQUIREMENTS_TRACEABILITY.md`, `SUBMISSION_CHECKLIST.md` | User + docs owner |
| A-3 | P0 | Remove `tested` from `FounderEmailCandidate.status` or rename to `self_test_only` and state it does not validate a founder address | `DATA_MODEL.md`, `DATA_SOURCING.md`, `API_CONTRACT.md` | Docs owner |
| A-4 | P1 | Restrict CV extraction to education/experience/skills/interests; no email/phone extraction | `AI_STRATEGY.md`, `SECURITY.md` | Docs owner |
| A-5 | P1 | Add sourced founder experience/background to Founder model, API and profile view, or record explicit limitation | `DATA_MODEL.md`, `API_CONTRACT.md`, `UX_SPEC.md` | Docs owner |
| A-6 | P1 | Produce a concrete, assumption-labelled cost-per-1,000 estimate with cited inputs or explicit TBDs | `DATA_SOURCING.md`, `METHODOLOGY_OUTLINE.md` | User + docs owner |
| A-7 | P1 | Define measurable database-quality minimums and assert them in tests | `TEST_STRATEGY.md`, `DATA_SOURCING.md` | Docs owner |
| A-8 | P2 | Confirm methodology ninth heading text; add WhatsApp checklist item; start hours log; fix stale "Phase 0 (current)" wording | `METHODOLOGY_OUTLINE.md`, `SUBMISSION_CHECKLIST.md`, `PROJECT_STATUS.md`, `DEVELOPMENT.md` | User + docs owner |
| A-9 | P2 | Document Vercel limitations and build-time public env rule | `ARCHITECTURE.md`, `SECURITY.md` | Docs owner |
| A-10 | P0 | Inspect `pdfjs-dist` and other LICENSE files before any install; keep manual fallback | `OPEN_SOURCE_REGISTER.md`, `NOTICE` | User/docs owner |

## 10. Prioritized decisions requiring the user's approval

**P0 — required before Phase 1 starts**

1. **Q3:** approve the seed-selection criterion (early-stage consumer AI / career-tech / developer-tools in India, or a different scope).
2. **Q4:** decide whether to commit public founder names with sources only (recommended) or also commit explicitly labelled pattern-inferred email strings.
3. **Q1:** confirm whether the Mapped walkthrough has been performed; if not, approve the plan to do it and record dated notes/screenshots as REQ-03 evidence.
4. **A-1 / A-2:** approve making the real-sample E2E walkthrough and the REQ-03 walkthrough evidence mandatory (currently wrongly optional/underspecified).
5. **A-3:** approve removing/renaming the `tested` email-candidate tier so no founder address is implied to have been tested.
6. **A-10:** approve the license-inspection checkpoint before Phase 1 installs anything.

**P1 — required before the affected phase completes**

7. **Q2:** choose real SMTP self-send vs clearly-labelled preview-only test send.
8. **Q6:** state whether local Ollama is available and which model, or confirm deterministic-only mode.
9. **A-4 / A-5 / A-6 / A-7:** approve the corrective edits to resume extraction, founder profile fields, cost estimate and dataset-quality gates.

**P2 — before submission**

10. **Q5 / Q7:** decide whether to publish a hosted demo, with access token, or submit the GitHub link only.
11. **Q8 / Q9:** confirm available hours and Google Doc ownership/link sharing.
12. **A-8 / A-9:** confirm the exact ninth methodology heading, WhatsApp checklist item, hours log and Vercel limitation notes.

**Gate statement (updated 2026-12-05):** all P0/P1/P2 decisions were approved and the corrective actions above were applied to documentation. Phase 1 is **AUTHORIZED** and will start on `feat/project-foundation`. No implementation code was added during the audit, and none was present when the gate was approved.
