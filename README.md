# Reachloom

AI-assisted founder discovery and personalized cold-email drafting for Indian startups.

> **Current status: Phase 4 — working product verified end to end, plus the Milestone 7 overview dashboard and guided onboarding.**
> The backend API, database, and frontend run locally; deterministic and optional Ollama modes are tested. Opening the app lands on the Overview dashboard (`/`): profile completeness, top matches, drafts awaiting review and recent activity, all derived from real data, with a guided journey and a guarded sample-profile prefill (`/profile` remains profile management).
> See [PROJECT_STATUS.md](./PROJECT_STATUS.md) for verified evidence, and [SUBMISSION_CHECKLIST.md](./SUBMISSION_CHECKLIST.md) for what remains.

## Objective

Reachloom turns a user's background into a short, explainable list of Indian startup founders worth contacting, with a reason for every recommendation and an editable, fact-grounded cold-email draft. It is an original implementation built from a minimal brief; Proofr's reference tool (mpped.com / "Mapped") is a workflow reference only, not a source of code, data or design assets.

- **Source of truth:** the five-page Proofr assignment brief in `reference/` (unmodified).
- **Deadline:** Monday, 7 December 2026, 6:00 PM IST. Internal freeze target: Monday, 7 December 2026, 12:00 PM IST.
- **Requirement IDs and evidence:** [docs/REQUIREMENTS_TRACEABILITY.md](./docs/REQUIREMENTS_TRACEABILITY.md).
- **Ambiguities:** [docs/OPEN_QUESTIONS.md](./docs/OPEN_QUESTIONS.md).

## Features

1. Land on the **Overview dashboard** (`/`): your next step, profile completeness (6 checks), relevant-founders/drafts/activity metrics from real data, top 3 score>0 matches with evidence links, drafts requiring attention (deep-linked into the editor), recent activity, and a guided Background → Discover → Review → Track journey. Then add a background by CV upload or structured manual answers covering all four required categories (education, past companies/experience, skills, interests); a clearly labelled sample-profile prefill (dashboard link or Background page) only prefills the form — nothing is saved until you explicitly confirm and save. CV extraction preserves PDF line boundaries and strips emails/phone numbers from retained facts. No account is needed: each browser gets a persistent anonymous workspace (secure HttpOnly cookie) owning exactly one profile — re-uploading a CV adds new proposed facts to that same profile (duplicates skipped, conflicts flagged for your decision) instead of replacing it — each upload shows a summary card (filename, counts, conflicts) with a compact upload history. Profile reset is disabled for this submission MVP (2026-12-06 forensic safeguard: the endpoint always returns 410 and no UI control exists).
2. Discover a curated, source-backed set of Indian startups and founders.
3. Rank founders with explainable, deterministic relevance scoring.
4. Show each founder's profile with cited evidence.
5. Generate short personalized email drafts grounded only in sourced facts.
6. Edit and review every draft; send only a test message to the user's own address.
7. Track drafted, test-sent, contacted, replied and follow-up states.
8. Document email discovery, verification limits and cost-per-1,000 methodology.

Strong UI/UX is a bonus; a working end-to-end flow is the priority. See [UX_SPEC.md](./UX_SPEC.md).

## Stack

| Layer | Choice |
| --- | --- |
| Frontend | React, TypeScript strict, Vite, Tailwind CSS, hand-rolled UI primitives in `frontend/src/components/ui.tsx` (shadcn/ui is not installed), React Router, TanStack Query, React Hook Form, Zod, Lucide |
| Backend | Node.js, Express, TypeScript strict, REST, Zod validation, centralized error handling |
| Database | PostgreSQL + Prisma ORM + Prisma migrations |
| AI | Local/open-source inference via Ollama where practical; deterministic fallbacks mandatory; no paid AI APIs |
| Resume parsing | Open-source PDF text extraction; validated MIME/extension/size; no trusted filenames |
| Email | Nodemailer, test delivery to the user's own address only, disabled by default |

See [DECISIONS.md](./DECISIONS.md) for rationale, [ARCHITECTURE.md](./ARCHITECTURE.md) for structure, [API_CONTRACT.md](./API_CONTRACT.md) and [DATA_MODEL.md](./DATA_MODEL.md) for the implemented contracts and schema.

## Engineering documents

| Document | Purpose |
| --- | --- |
| [AGENTS.md](./AGENTS.md) | Permanent rules for OpenCode and future coding agents |
| [DEVELOPMENT.md](./DEVELOPMENT.md) | Phased plan, gates, schedule, recovery priorities |
| [PROJECT_STATUS.md](./PROJECT_STATUS.md) | Living status, blockers, evidence, next action |
| [DECISIONS.md](./DECISIONS.md) | Architecture decision records and unresolved choices |
| [ARCHITECTURE.md](./ARCHITECTURE.md) | System context, components, flows, deployment, failure paths |
| [API_CONTRACT.md](./API_CONTRACT.md) | PROPOSED REST endpoints, validation, errors, pagination |
| [DATA_MODEL.md](./DATA_MODEL.md) | Proposed entities, constraints, indexes, migrations |
| [SECURITY.md](./SECURITY.md) | Threat model and controls |
| [AI_STRATEGY.md](./AI_STRATEGY.md) | Extraction, matching, grounding, fallbacks, RAG decision |
| [DATA_SOURCING.md](./DATA_SOURCING.md) | Startup sourcing, provenance, email discovery, cost method |
| [TEST_STRATEGY.md](./TEST_STRATEGY.md) | Test layers, fixtures, acceptance gates |
| [UX_SPEC.md](./UX_SPEC.md) | Pages, components, states, accessibility |
| [OPEN_SOURCE_POLICY.md](./OPEN_SOURCE_POLICY.md) | Reuse, licensing, attribution, restrictions |
| [docs/OPEN_SOURCE_REGISTER.md](./docs/OPEN_SOURCE_REGISTER.md) | Candidate libraries and verification status |
| [SUBMISSION_CHECKLIST.md](./SUBMISSION_CHECKLIST.md) | Every Proofr deliverable and link |
| [docs/REQUIREMENTS_TRACEABILITY.md](./docs/REQUIREMENTS_TRACEABILITY.md) | Requirement → implementation → evidence map |
| [docs/METHODOLOGY_OUTLINE.md](./docs/METHODOLOGY_OUTLINE.md) | Exact Proofr methodology headings and order |
| [docs/OPEN_QUESTIONS.md](./docs/OPEN_QUESTIONS.md) | Decisions that must not be silently resolved |
| [docs/ASSIGNMENT_COMPLIANCE_AUDIT.md](./docs/ASSIGNMENT_COMPLIANCE_AUDIT.md) | Strict requirement-by-requirement audit; Phase 1 gate status |
| [docs/PHASE1_REPORT.md](./docs/PHASE1_REPORT.md) | Phase 1 evidence, failures and fixes |
| [docs/PHASE2_REPORT.md](./docs/PHASE2_REPORT.md) | Phase 2 core workflow evidence |
| [docs/DATASET_VERIFICATION.md](./docs/DATASET_VERIFICATION.md) | Source-by-source dataset audit |

## Important constraints

- Never commit credentials, `.env` files, personal resumes or the assignment PDF.
- Never send email to real founders during the assignment. Test sends go to the user's own address only.
- Never claim an email is verified from syntax or MX checks alone.
- Do not copy Mapped or any other proprietary implementation; build Reachloom independently.
- Respect every source site's terms; no scraping against site rules.

## Setup

Prerequisites: Node 24+, npm 11+, PostgreSQL 14+ (local or Neon).

### PostgreSQL setup (required before first run)

1. Install PostgreSQL (14+) and confirm the `postgresql-x64-18` (or your version's) Windows service is **Running**. Command-line tools live in `C:\Program Files\PostgreSQL\<version>\bin` and may not be on your `PATH` — that is fine; pgAdmin and Prisma do not need them on `PATH`.
2. Open **pgAdmin**, connect to the local server (`localhost:5432`) as user `postgres` with the password you set when installing PostgreSQL.
3. Right-click **Databases → Create → Database…**, name it `reachloom`, and save. (On the original author's machine this database already exists with the schema applied; see [PROJECT_STATUS.md](./PROJECT_STATUS.md).)
4. In pgAdmin you can inspect it under `reachloom → Schemas → public → Tables` (`Startup`, `Founder`, `EvidenceSource`, `FounderEmailCandidate`, …).
5. Copy `backend/.env.example` to `backend/.env` (gitignored — never commit it) and replace every `<...>` placeholder in `DATABASE_URL` with your username, password and database name, e.g. `postgresql://<username>:<password>@localhost:5432/reachloom?schema=public`. If your password contains `@`, `:`, `/` or other URL-special characters, percent-encode it.

### Run

```bash
cd backend && npm install && cp .env.example .env
# set DATABASE_URL in backend/.env (see PostgreSQL setup above)
npx prisma generate
npx prisma migrate deploy
npm run db:seed
npm run dev            # http://localhost:4000/api/health

cd ../frontend && npm install && cp .env.example .env
npm run dev            # http://localhost:5173
```

Notes: **both servers must be running** — with only the frontend up, every page shows a connection error. Locally, the Vite dev server proxies `/api` to `http://localhost:4000`, so no `VITE_API_URL` is needed (set it only for split deployments; see `frontend/.env.example`). The seed is idempotent (current verified output: `{"startups":15,"founders":26,"sources":16,"emailCandidates":2}`).

From the repository root: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`.
CI runs the same checks plus migrate/seed with a temporary PostgreSQL service.
Mail is preview-only by default; Ollama is optional and local-only. See [docs/PHASE1_REPORT.md](./docs/PHASE1_REPORT.md) for actual verification results.
