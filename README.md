<div align="center">

# 🧵 Reachloom

### Founder discovery, explained.

<p>
Find founders <b>worth writing to</b> — then prove why.<br>
Reachloom turns your background into a short, explainable list of Indian startup founders,<br>
each with cited evidence and a fact-grounded, editable outreach draft.
</p>

<p>
<a href="https://reachloom.vercel.app"><img src="https://img.shields.io/badge/Live_Demo-reachloom.vercel.app-8957E5?style=for-the-badge" alt="Live Demo" /></a>
</p>

<p>
<img src="https://img.shields.io/badge/React_19-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React 19" />
<img src="https://img.shields.io/badge/TypeScript_5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript 5.9" />
<img src="https://img.shields.io/badge/Vite_6-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite 6" />
<img src="https://img.shields.io/badge/Tailwind_CSS_4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4" />
</p>

<p>
<img src="https://img.shields.io/badge/Express_5-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express 5" />
<img src="https://img.shields.io/badge/PostgreSQL-336791?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL" />
<img src="https://img.shields.io/badge/Prisma_6-2D3748?style=for-the-badge&logo=prisma&logoColor=white" alt="Prisma 6" />
<img src="https://img.shields.io/badge/Ollama-optional_local-FFFFFF?style=for-the-badge&logo=ollama&logoColor=black" alt="Ollama optional local inference" />
</p>

<p>
<img src="https://img.shields.io/github/stars/soubhagya-behera/Reachloom?style=flat-square&logo=github" alt="GitHub stars" />
<img src="https://img.shields.io/github/last-commit/soubhagya-behera/Reachloom?style=flat-square" alt="Last commit" />
<img src="https://img.shields.io/badge/Matching-deterministic--v1-8957E5?style=flat-square" alt="Deterministic matching v1" />
<img src="https://img.shields.io/badge/Live_Demo-Available-198754?style=flat-square" alt="Live demo available" />
</p>

<p>
<img src="https://readme-typing-svg.demolab.com?font=Fira+Code&amp;pause=1000&amp;color=6366F1&amp;center=true&amp;vCenter=true&amp;width=620&amp;lines=Discover+founders+worth+reaching.;Understand+every+match.;Draft+with+sourced+context.;Keep+outreach+human." alt="Discover founders worth reaching. Understand every match. Draft with sourced context. Keep outreach human." />
</p>

<p>
<a href="#preview">Product Preview</a> •
<a href="#features">Features</a> •
<a href="#how-it-works">How It Works</a> •
<a href="#architecture">Architecture</a> •
<a href="#matching">Matching</a> •
<a href="#getting-started">Getting Started</a> •
<a href="#api-reference">API Reference</a> •
<a href="#testing">Testing</a>
</p>

</div>

> [!NOTE]
> Reachloom is an **explainable discovery and drafting workspace** — not an autonomous sales agent, not an automatic email sender, and not a verified founder-email database. Ranking is **deterministic** (no model involvement); the optional language model only rewords a draft, locally, and its output is validated before use. A public demo is available at [reachloom.vercel.app](https://reachloom.vercel.app); local development setup is also documented below.

---

<a id="preview"></a>

## 📸 Product Preview

Genuine screenshots from the repository's own walkthrough evidence (`docs/evidence/screenshots/`).

<table>
<tr>
<td width="50%" valign="top">
<img src="docs/evidence/screenshots/01-landing.png" alt="Reachloom landing page" width="100%" />
<p align="center"><b>Landing</b> — “Find founders worth writing to.”</p>
</td>
<td width="50%" valign="top">
<img src="docs/evidence/screenshots/02-dashboard.png" alt="Reachloom overview dashboard with top founder matches" width="100%" />
<p align="center"><b>Overview Dashboard</b> — profile completeness, top matches, next step</p>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<img src="docs/evidence/screenshots/03-matches.png" alt="Ranked founder matches with weighted reasons and evidence links" width="100%" />
<p align="center"><b>Matches</b> — every score broken into weighted, sourced reasons</p>
</td>
<td width="50%" valign="top">
<img src="docs/evidence/screenshots/04-outreach.png" alt="Outreach draft editor showing the draft, its evidence, and the timeline" width="100%" />
<p align="center"><b>Outreach Review</b> — editable grounded draft, evidence, timeline</p>
</td>
</tr>
</table>

---

<a id="features"></a>

## ✨ Features

<table>
<tr>
<td width="50%" valign="top">

### 📄 Resume-to-Profile Extraction

Upload a PDF CV (processed in memory, never retained) or enter your background manually. Extraction proposes structured education, experience, project, skill, certification, interest and open-source facts for your review.

</td>
<td width="50%" valign="top">

### ✏️ Review Before Anything Counts

Confirm, edit, or remove every proposed fact. Only **confirmed** facts are ever used for matching or drafting — nothing is silently trusted.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 🏢 Curated Startup Discovery

Browse a small, hand-verified sample of Indian startups and founders — read-only, every record carrying its public source.

</td>
<td width="50%" valign="top">

### 🎯 Explainable Deterministic Matching

Six fixed weighted factors produce every score. Each reason shows its weight and links to its evidence. Founders with no sourced overlap (score `0`) are never presented as recommendations.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 🔎 Evidence-Backed Founder Profiles

Role, startup, experience and background claims are shown alongside the source they were taken from — title, URL, capture date and snippet.

</td>
<td width="50%" valign="top">

### ✉️ Grounded Draft Generation

A slot-based template builds the email only from your confirmed facts, sourced founder/startup text, and the founder's actual match reasons. Optional local Ollama polishing is validated against allowed facts and falls back to the template on any failure. Modes are `template` and `ollama_polished`.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 👀 Preview-First Test Delivery

Test send is a **preview by default** and sends nothing. A real send requires explicit SMTP configuration and can only ever go to your own configured test address — never to a founder.

</td>
<td width="50%" valign="top">

### 🧭 Outreach Timeline Tracking

Record `drafted → test_sent → contacted → replied → follow_up` states manually on an append-only timeline, scoped to your own drafts.

</td>
</tr>
</table>

---

<a id="how-it-works"></a>

## 🔄 How It Works

```mermaid
flowchart LR
    A["Add background<br/>CV PDF or manual entry"] --> B["Review proposed facts<br/>confirm, edit, or remove"]
    B --> C["Discover curated<br/>Indian startups"]
    C --> D["Rank founders<br/>deterministic scoring"]
    D --> E["Inspect profile<br/>and source evidence"]
    E --> F["Generate grounded draft<br/>template, optional Ollama polish"]
    F --> G["Edit, preview, track<br/>outreach timeline"]
```

1. **Add your background** — upload a CV (PDF) or fill in education, experience, skills and interests manually.
2. **Review the facts** — extraction only *proposes* facts; you confirm, edit, or delete them.
3. **Discover startups** — browse the curated, source-backed directory.
4. **Rank founders** — deterministic scoring over confirmed facts only; every recommendation explains itself.
5. **Inspect evidence** — open a founder profile and follow each claim back to its public source.
6. **Generate a draft** — grounded in confirmed facts and sourced text; optionally reworded by a local model.
7. **Review and track** — edit the draft, preview (or self-test) safely, then record outreach states on the timeline.

The root route (`/`) is the landing page; choosing **Enter Reachloom** opens the **Overview dashboard** (`/app`): profile completeness, top matches, drafts awaiting attention, recent activity, and a guided Background → Discover → Review → Track journey — all derived from real data, with honest empty states.

---

<a id="architecture"></a>

## 🏗️ Architecture

The browser only talks to the API. The API never exposes the database, the local model, or SMTP directly to the client.

```mermaid
flowchart TB
    subgraph FE["React + TypeScript + Vite frontend"]
        UI["Landing, dashboard, background,<br/>discover, matches, founder, outreach"]
    end
    subgraph BE["Express + TypeScript REST API"]
        API["Routes, Zod validation, services"]
        MATCH["Deterministic matching"]
        DRAFT["Template drafts, optional Ollama polish"]
        MAIL["Test-send guard"]
    end
    DB[("PostgreSQL via Prisma")]
    OL["Ollama local inference - optional"]
    SMTP["SMTP - optional test delivery only"]
    RECIP["Operator test address only"]
    UI -->|"REST plus HttpOnly session cookie"| API
    API --> MATCH
    API --> DRAFT
    API --> MAIL
    MATCH --> DB
    DRAFT --> DB
    MAIL -. optional .-> SMTP
    SMTP --> RECIP
    DRAFT -. optional .-> OL
```

| Component | Responsibility |
| --- | --- |
| Frontend (`frontend/`) | Landing, overview, background/profile, discover, matches, founder profile, outreach. All state arrives from the API via TanStack Query; there is no matching or mailing logic in the browser. |
| Backend routes (`backend/src/routes/`) | Thin controllers: parse and validate input with Zod, delegate to one service method. |
| Services (`backend/src/services/`) | `profileService` + `extractionService` (PDF text, fact proposals), `matchingService` (deterministic ranking), `discoveryService` (read-only directory), `draftService` + `aiService` (grounded drafts, optional polish), `outreachService` (the only place mail can be sent, plus timeline events). |
| Database (`backend/prisma/`) | PostgreSQL schema, versioned migrations, idempotent curated seed. |
| Sessions | No accounts. Each browser gets an anonymous workspace via an HttpOnly cookie; only its SHA-256 hash is stored. Each workspace owns exactly one profile. |

---

<a id="matching"></a>

## 🧠 Matching and Explainability

Ranking is **deterministic** (`deterministic-v1`, score in `[0, 1]`) and computed live from your **confirmed** facts. The language model never touches matching — it cannot add factors, change weights, scores, or order. That separation is deliberate: relevance is auditable arithmetic; the model, when enabled, only rewords prose.

| Factor | Weight | Signal |
| --- | ---: | --- |
| 🤝 Shared skills | 0.30 | A profile skill appears in sourced founder/startup text |
| 🧭 Sector interest | 0.25 | A profile interest token matches the startup sector or description |
| 🧱 Shared experience | 0.15 | A non-generic experience token overlaps founder text |
| 🎓 Education overlap | 0.10 | A recognised institution token (IIT, BITS, …) appears in founder text |
| 📍 Location | 0.10 | Profile and startup locations share a token |
| 🌱 Stage fit | 0.10 | An early-stage interest matches a sourced startup stage |

<details>
<summary>⚙️ Matching guardrails (expand)</summary>

- Stopwords and generic role words (`engineer`, `team`, `founder`, …) can never fire a factor.
- Education overlap requires a real institution token; shared-skill matching is phrase-based against skills actually present in sourced text.
- Ties break by score, then founder name, then founder ID — ordering is stable and testable.
- Only founders with a score above `0` are returned as matches; the full directory remains available under Discover.
- The score is an explainable relevance heuristic over a tiny curated sample — not a prediction of reply probability, fit, or founder quality.

</details>

---

<a id="data-integrity"></a>

## 🗂️ Data Integrity and Sourcing

Reachloom ships a **small curated sample, not a comprehensive database** — verified source-by-source in [docs/DATASET_VERIFICATION.md](./docs/DATASET_VERIFICATION.md):

<p>
<img src="https://img.shields.io/badge/Startups-15-198754?style=flat-square" alt="15 startups" />
<img src="https://img.shields.io/badge/Founders-26-198754?style=flat-square" alt="26 founders" />
<img src="https://img.shields.io/badge/Evidence_sources-16-6c757d?style=flat-square" alt="16 evidence sources" />
<img src="https://img.shields.io/badge/Stored_email_candidates-2_source--confirmed-8957E5?style=flat-square" alt="2 stored source-confirmed email candidates" />
</p>

- Every startup and founder record stores a source URL, title, capture date and snippet, so every claim can be traced. Records were compiled by hand from public pages — no bulk scraping, no bypassing access controls.
- Fields a source does not state stay **empty** (for example most stages and some locations), rather than being embellished. One inferred stage value found during verification was removed.
- **Email honesty:** an address is stored only when a public source actually publishes it (`source_confirmed`). The current seed stores **2** such candidates — published on one company's official site — and stores nothing for the other 24 founders, because no source used publishes an address for them. None are pattern-guessed or fabricated.
- `source_confirmed` means *published with attribution* — it is **not** mailbox verification and **not** a deliverability test. Syntax or MX checks are never treated as proof a mailbox exists, and no email was sent to any founder address.

See [docs/METHODOLOGY.md](./docs/METHODOLOGY.md) for the full sourcing method, email-finding tiers, and the cost-per-1,000 planning estimate.

---

<a id="security"></a>

## 🔐 Security and Privacy

Implemented controls in code (not a formal security certification or audit):

| Control | How it works |
| --- | --- |
| Memory-only CV processing | PDF uploads use memory storage with a **5 MB** cap; MIME type, `.pdf` extension and the `%PDF` signature are all checked. The uploaded file is never retained — extraction batches record only counts, timestamp, and a sanitized filename. Raw resume text is not stored. |
| Fact review boundary | Extracted facts are proposals until you confirm them; emails and phone numbers are stripped from extracted labels. Only confirmed facts feed matching and drafts. |
| Session isolation | Anonymous workspaces via an HttpOnly, `SameSite=Lax` cookie (180-day sliding expiry; `Secure` in production). Only the token's SHA-256 hash is stored server-side, and every user-owned read/write is scoped to its workspace. |
| Preview-first email | Test send returns a preview and makes no network call unless SMTP is explicitly enabled **and** a test recipient is configured; any other recipient is refused with `403` before a transport is created. The actual recipient is taken from the environment, never from the request or founder data. |
| Headers and CORS | Helmet security headers, `x-powered-by` disabled, 1 MB JSON body limit, and an origin allowlist (`CORS_ORIGIN`; loopback development origins are tolerated only outside production). |
| Secrets handling | Environment variables only. Real `.env` files are gitignored; committed `.env.example` files contain placeholders only. Zod validates configuration and every API boundary. |

---

<a id="tech-stack"></a>

## 🛠️ Technology Stack

| Layer | Technologies (verified in `package.json` files) |
| --- | --- |
| Frontend | React 19.3 · TypeScript 5.9 (strict) · Vite 6.4 · Tailwind CSS 4.3 · React Router 7.18 · TanStack Query 5.108 · React Hook Form 7.92 · Zod 4.6 · Lucide React 1.88 |
| Backend | Node.js · Express 5.3 · TypeScript 5.9 (strict) · REST · Zod 4.6 validation at every boundary · Helmet 8 · Multer 2.5 (memory upload) |
| Database | PostgreSQL · Prisma 6.19 (client + versioned migrations + idempotent seed) |
| CV parsing | `pdfjs-dist` 6.5 text extraction in Node — local, no paid APIs |
| AI draft step | Ollama (optional, local-only inference) — deterministic templates always work without it; no paid AI APIs or keys |
| Email | Nodemailer 10.6 — disabled by default, test-recipient allowlisted (see [Security](#security)) |
| Testing and tooling | Vitest 3 · Supertest 7 · Testing Library · ESLint 9 · GitHub Actions CI |

Versions and licenses for every direct dependency are recorded in [NOTICE](./NOTICE). UI primitives are hand-rolled in `frontend/src/components/ui.tsx`; no shadcn/ui or animation library is installed.

---

<a id="getting-started"></a>

## 🚀 Getting Started

### Prerequisites

- **Node.js 24+** and **npm** (CI uses Node 24)
- **PostgreSQL** (CI uses Postgres 17; a local install or a hosted connection string such as Neon both work)
- Optional: [Ollama](https://ollama.com) running locally, only if you want draft polishing

### 1. Create the database

Create an empty database named `reachloom` first — for example with `psql`:

```bash
psql -U postgres -c "CREATE DATABASE reachloom;"
# or: createdb reachloom
```

### 2. Configure and seed the backend

```bash
cd backend
cp .env.example .env        # Windows PowerShell: Copy-Item .env.example .env
# then set DATABASE_URL in backend/.env, e.g.
# DATABASE_URL=postgresql://<user>:<password>@localhost:5432/reachloom?schema=public
npm install
npm run prisma:generate     # generate the Prisma client
npm run prisma:migrate      # apply migrations (prisma migrate deploy)
npm run db:seed             # load the curated dataset (idempotent upserts)
cd ..
```

The seed loads 15 startups, 26 founders, 16 evidence sources, and 2 source-confirmed email candidates (see [Data Integrity](#data-integrity)). Re-running it is safe.

### 3. Configure the frontend

```bash
cd frontend
npm install
cd ..
# No frontend .env is needed locally: the Vite dev server proxies /api to
# http://localhost:4000. Copy frontend/.env.example to .env only for a split
# deployment where the API runs on a different origin (VITE_API_URL).
```

### 4. Run it (two terminals, from the repository root)

```bash
npm run dev:backend    # Express API on http://localhost:4000 (uses backend/.env)
npm run dev:frontend   # React app on http://localhost:5173
```

**Both servers must be running** — with only the frontend up, every page shows a connection error. Verify the API and database with `http://localhost:4000/api/health`, then open `http://localhost:5173`.

<details>
<summary>🔐 Environment variables (expand)</summary>

All configuration is via environment variables. Copy the `.env.example` files, replace the placeholders, and never commit a real `.env`. Example/default credentials in templates are for local development only — they are not safe for production.

**Backend (`backend/.env`):**

| Variable | Purpose | Default |
| --- | --- | --- |
| `DATABASE_URL` | PostgreSQL connection string | set yours (see `.env.example`) |
| `PORT` | API port | `4000` |
| `NODE_ENV` | `development` / `test` / `production` | `development` |
| `CORS_ORIGIN` | Allowed browser origin(s), comma-separated | `http://localhost:5173` |
| `OLLAMA_ENABLED` | Enable optional local draft polishing | `false` |
| `OLLAMA_BASE_URL` | Ollama endpoint — loopback only, enforced at startup | `http://127.0.0.1:11434` |
| `OLLAMA_MODEL` | Model name, e.g. `llama3.2:1b` | unset (polish stays off) |
| `OLLAMA_TIMEOUT_MS` | Ollama request timeout | `4000` |
| `SMTP_ENABLED` | Enable real test sends | `false` |
| `TEST_RECIPIENT_EMAIL` | The only address a real test send may go to (your own) | unset (preview only) |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM` | SMTP settings for the optional test path | `localhost`, `1025`, —, —, `reachloom@localhost` |

**Frontend (`frontend/.env`, optional):** `VITE_API_URL` only — needed solely when the API is deployed on a different origin than the page.

</details>

<details>
<summary>🤖 Optional: local Ollama polishing (expand)</summary>

Ollama is **optional**. Without it, every draft is generated by the deterministic template (`mode: template`) and the app works fully.

```bash
# install Ollama from ollama.com, then pull a small local model, e.g.
ollama pull llama3.2:1b
```

In `backend/.env`:

```bash
OLLAMA_ENABLED=true
OLLAMA_BASE_URL=http://127.0.0.1:11434
OLLAMA_MODEL=llama3.2:1b
```

The endpoint must resolve to a loopback host (`127.0.0.1`, `localhost`, or `::1`) — startup rejects anything else. The model only rewords the template draft using supplied facts; the rewrite must pass a grounding check (no invented names, emails, links, or claims) or the app falls back to the template. Successful two-mode API walkthrough evidence is recorded in [docs/evidence/E2E_API_OLLAMA.md](./docs/evidence/E2E_API_OLLAMA.md).

</details>

<details>
<summary>✉️ Optional: SMTP test delivery (expand)</summary>

Mail delivery is **preview-only by default**. To allow a real *test* send — to your own address only — set in `backend/.env`:

```bash
SMTP_ENABLED=true
TEST_RECIPIENT_EMAIL=<your-own-email>
SMTP_HOST=<smtp-host>
SMTP_PORT=<smtp-port>
# SMTP_USER / SMTP_PASSWORD / SMTP_FROM as required by your server
```

A test-send request whose recipient does not exactly match `TEST_RECIPIENT_EMAIL` (case-insensitive) is refused with `403` before any network call. Founder addresses are never used as recipients.

</details>

### Root commands

| Command | What it runs |
| --- | --- |
| `npm run dev:backend` | Backend API in watch mode |
| `npm run dev:frontend` | Frontend dev server |
| `npm run lint` | ESLint (frontend + backend) |
| `npm run typecheck` | TypeScript strict check (frontend + backend) |
| `npm test` | Frontend tests, then backend tests |
| `npm run build` | Production builds (frontend + backend) |

---

<a id="api-reference"></a>

## 🔌 API Reference

Implemented endpoints only (verified in `backend/src/routes/`). All routes except health are scoped to the caller's anonymous workspace session; public startup/founder data is shared and read-only.

| Area | Endpoints |
| --- | --- |
| Health | `GET /api/health` |
| Profile | `GET /api/profile` · `POST /api/profile` · `PATCH /api/profile` · `POST /api/profile/resume` · `POST /api/profile/facts` · `PATCH /api/profile/facts/:factId` · `DELETE /api/profile/facts/:factId` · `POST /api/profile/reset` (always `410`) |
| Discovery | `GET /api/startups` · `GET /api/startups/:startupId` · `GET /api/founders/:founderId` |
| Matching | `GET /api/matches` · `GET /api/matches/:founderId/explanation` |
| Drafts | `POST /api/drafts/generate` · `GET /api/drafts` · `PATCH /api/drafts/:draftId` · `POST /api/drafts/:draftId/test-send` |
| Outreach | `GET /api/outreach/events` · `PATCH /api/outreach/:founderId/state` |

<details>
<summary>👤 Profile and resume (expand)</summary>

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/profile` | The workspace's single profile with its facts |
| POST | `/api/profile` | Create on first save (`201`), update/merge in place afterwards (`200`) — never creates a second profile |
| PATCH | `/api/profile` | Update personal information |
| POST | `/api/profile/resume` | Multipart PDF upload (`file`, max 5 MB, memory storage). Returns proposed facts for review; `retainedFile: false` |
| POST | `/api/profile/facts` | Add a fact manually |
| PATCH | `/api/profile/facts/:factId` | Edit a fact (including confirm/unconfirm) |
| DELETE | `/api/profile/facts/:factId` | Remove a fact (`204`) |
| POST | `/api/profile/reset` | **Disabled** — always returns `410 RESET_DISABLED` and touches no records |

Fact kinds: `education`, `experience`, `skill`, `interest`, `project`, `certification`, `opensource`.

</details>

<details>
<summary>🔎 Discovery and matching (expand)</summary>

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/startups` | Paginated curated startup directory (`?page&limit`) |
| GET | `/api/startups/:startupId` | One startup with its founders and source |
| GET | `/api/founders/:founderId` | One founder profile with source evidence |
| GET | `/api/matches` | Ranked founders (score > 0) with weighted reasons and evidence links (`?page&limit`) |
| GET | `/api/matches/:founderId/explanation` | The full scoring explanation for one founder |

</details>

<details>
<summary>✉️ Drafts and outreach (expand)</summary>

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/api/drafts/generate` | Generate (or return the existing) grounded draft for a founder; body `{ founderId, tone? }`, mode recorded as `template` or `ollama_polished` |
| GET | `/api/drafts` | The workspace's drafts |
| PATCH | `/api/drafts/:draftId` | Save manual edits (increments the draft version) |
| POST | `/api/drafts/:draftId/test-send` | Preview by default; real send only to the configured test recipient (see [Security](#security)) |
| GET | `/api/outreach/events` | Timeline events for the workspace's drafts (`?founderId=` optional) |
| PATCH | `/api/outreach/:founderId/state` | Record `contacted`, `replied`, or `follow_up` manually |

</details>

<details>
<summary>🩺 Health (expand)</summary>

`GET /api/health` returns `{ status, aiMode, mailEnabled, dbConnected, startedAt }` — a quick way to confirm the API, database connection, and whether optional Ollama/SMTP modes are on.

</details>

---

<a id="testing"></a>

## 🧪 Testing and Engineering Quality

| Check | Scope |
| --- | --- |
| Frontend tests | **51 tests across 6 files** (Vitest + Testing Library + jsdom) — component, page, dashboard-logic and API-client suites. Verified passing locally on 2026-12-07. |
| Backend tests | **93 tests across 11 files** (Vitest + Supertest) covering matching, extraction, drafts/AI grounding, SMTP guard, workspace isolation, seed data and end-to-end workflow. Requires PostgreSQL with migrations and seed applied (as CI does). Verified **93/93 passing** locally via the scratch launcher (2026-12-07); see below. |
| Typecheck | TypeScript strict, frontend + backend — **PASS** (verified locally, 2026-12-07) |
| Lint | ESLint, frontend + backend — **PASS** (verified locally, 2026-12-07) |
| Build | Vite production build + backend `tsc` build — **PASS** (verified locally, 2026-12-07) |
| API walkthrough evidence | Deterministic and Ollama-enabled end-to-end runs recorded 2026-12-05 in [docs/evidence/E2E_API_DETERMINISTIC.md](./docs/evidence/E2E_API_DETERMINISTIC.md) and [docs/evidence/E2E_API_OLLAMA.md](./docs/evidence/E2E_API_OLLAMA.md) |

```bash
npm test            # frontend tests, then backend tests (backend needs the seeded database)
npm run test:backend:scratch   # Windows local: backend suite only, isolated scratch database (see below)
npm run typecheck
npm run lint
npm run build
```

**CI** (`.github/workflows/ci.yml`, on push/PR to `main` and `feat/**`): a Postgres 17 service container with Node 24 runs dependency install → Prisma client generation → lint → typecheck → migrations → seed → tests → build.

Locally, the backend suite reads `DATABASE_URL` (an inherited value wins over `backend/.env`, per `backend/vitest.config.ts`). On Windows, `npm run test:backend:scratch` launches it through a guarded script that overrides `DATABASE_URL` in memory to an isolated scratch database and asserts the exact database name before Vitest starts, so `backend/.env` can never point tests at a personal database. Generic/CI environments use the root `npm test` unchanged, with their own database.

No coverage percentage or production-readiness claim is made — the counts above are the suite sizes in the tree, nothing stronger.

---

<a id="project-structure"></a>

## 🗂️ Project Structure

```text
Reachloom/
├── .github/workflows/ci.yml      # CI: Postgres 17 service, lint, typecheck, migrate, seed, test, build
├── ARCHITECTURE.md               # components, data flow, matching, email-safety boundary
├── NOTICE                        # third-party components, versions, licenses
├── backend/
│   ├── prisma/                   # schema.prisma, migrations/, seed.ts + seed-data.json (curated dataset)
│   ├── src/
│   │   ├── config/               # environment schema (Zod, loopback-only Ollama)
│   │   ├── db/ middleware/       # Prisma client · session cookie, errors
│   │   ├── routes/               # health, profile, discovery, matching, drafts, outreach
│   │   ├── services/             # extraction, profile, matching, discovery, drafts/AI, outreach, health
│   │   ├── app.ts contracts.ts errors.ts http.ts index.ts
│   ├── tests/                    # 11 backend test files + fixtures
│   └── .env.example
├── frontend/
│   ├── public/favicon.svg
│   ├── src/
│   │   ├── components/           # SilkBackground, hand-rolled UI primitives
│   │   ├── lib/                  # API client, dashboard derivations, sample profile
│   │   ├── pages/                # Landing, Dashboard, Profile, Discover, Matches, Founder, Outreach
│   │   ├── types/ test/
│   │   └── App.tsx main.tsx
│   └── .env.example
├── docs/
│   ├── METHODOLOGY.md            # approach, sourcing, matching, costs, limitations, what's next
│   ├── DATASET_VERIFICATION.md   # source-by-source audit of the 15 startups / 26 founders
│   └── evidence/                 # E2E API walkthroughs + genuine UI screenshots
└── package.json                  # root scripts: dev:backend, dev:frontend, lint, typecheck, test, build
```

Frontend routes: `/` landing · `/app` overview · `/profile` background · `/discover` directory · `/matches` ranked founders · `/founders/:founderId` profile · `/outreach` drafts and timeline.

---

<a id="limitations"></a>

## ⚠️ Limitations and Roadmap

Implemented today is everything above. Honest limits, verified against the tree:

- **Small curated dataset** — 15 startups / 26 founders, with fields left empty where sources are silent. This is a reviewable sample, not a database of Indian founders.
- **Email coverage is intentionally tiny** — only 2 source-confirmed candidates are stored; for the other 24 founders no published address was found in the sources used, so none is stored or guessed. Stored addresses are not mailbox-verified.
- **Hosted demo available** — a public evaluation instance is deployed at [reachloom.vercel.app](https://reachloom.vercel.app); local development remains supported.
- **No production accounts or multi-tenancy** — identity is an anonymous per-browser HttpOnly-cookie workspace owning one profile. Profile reset is disabled (`410`).
- **Optional local AI only** — without Ollama, drafts are template-only. CV extraction is heuristic text parsing with no OCR, so scanned/image-only CVs fall back to manual entry.
- **Test delivery only** — mail can only go to the operator's configured test address. Real-founder emailing is out of scope by design.

**Roadmap (planned, not implemented):** a larger sourced dataset with a review pipeline and source-freshness tracking; production authentication and multi-tenancy; consent-aware verification; retrieval over a larger corpus with an evaluation harness before any vector search; queue-based sending with strict abuse controls. See [docs/METHODOLOGY.md](./docs/METHODOLOGY.md) for the reasoning behind this order.

---

<a id="documentation"></a>

## 📚 Documentation

- [ARCHITECTURE.md](./ARCHITECTURE.md) — components, data flow, matching, draft generation, and the email-safety boundary
- [docs/METHODOLOGY.md](./docs/METHODOLOGY.md) — approach, data sourcing, email-finding method, matching, costs, limitations, and product direction
- [docs/DATASET_VERIFICATION.md](./docs/DATASET_VERIFICATION.md) — source-by-source verification of the 15 startups and 26 founders
- [docs/evidence/E2E_API_DETERMINISTIC.md](./docs/evidence/E2E_API_DETERMINISTIC.md) · [docs/evidence/E2E_API_OLLAMA.md](./docs/evidence/E2E_API_OLLAMA.md) — recorded API walkthroughs in both draft modes
- [NOTICE](./NOTICE) — third-party components, pinned versions, and licenses

---

<div align="center">

### 👨‍💻 Built by Soubhagya Kumar Behera

<p>Full-stack React, TypeScript, Node.js and PostgreSQL — with deterministic systems first, and AI only where it earns its place.</p>

<p>
<a href="https://github.com/soubhagya-behera"><img src="https://img.shields.io/badge/GitHub-soubhagya--behera-181717?style=for-the-badge&logo=github&logoColor=white" alt="GitHub profile" /></a>
<a href="https://github.com/soubhagya-behera/Reachloom"><img src="https://img.shields.io/badge/Reachloom-Repository-8957E5?style=for-the-badge&logo=github&logoColor=white" alt="Reachloom repository" /></a>
</p>

<p>If Reachloom's approach to explainable founder discovery and responsible outreach is interesting to you, consider giving the repository a star.</p>

<details>
<summary>⭐ Star History</summary>

<p>
<img src="https://api.star-history.com/svg?repos=soubhagya-behera/Reachloom&amp;type=Date" alt="Star History" />
</p>

</details>

<p><sub>An original implementation built from a minimal brief, with Mapped (mpped.com) as a workflow reference. Test delivery is restricted to the operator's own configured address — no founder is ever emailed.</sub></p>

</div>
