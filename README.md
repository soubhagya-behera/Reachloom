<div align="center">

# 🧵 Reachloom

### Turn your background into meaningful founder connections.

<p>
<b>Find the right founders. Start meaningful conversations.</b><br/>
Reachloom turns a resume or a few structured answers into a short, explainable shortlist of Indian startup founders worth contacting — with cited evidence behind every recommendation and an editable, fact-grounded draft you review before anything is sent.
</p>

<p>
<img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=18&pause=1000&color=6366F1&center=true&width=560&lines=Discover+Indian+startup+founders;Understand+every+recommendation;Draft+fact-grounded+outreach;Build+meaningful+connections" alt="Discover Indian startup founders — understand every recommendation — draft fact-grounded outreach — build meaningful connections" />
</p>

<p>
<a href="#features"><img src="https://img.shields.io/badge/Features-6366F1?style=for-the-badge" alt="Features" /></a>
<a href="#product-tour"><img src="https://img.shields.io/badge/Product_Tour-0D9488?style=for-the-badge" alt="Product tour" /></a>
<a href="#architecture"><img src="https://img.shields.io/badge/Architecture-06B6D4?style=for-the-badge&logoColor=white" alt="Architecture" /></a>
<a href="#api-reference"><img src="https://img.shields.io/badge/API-111827?style=for-the-badge" alt="API reference" /></a>
<a href="#getting-started"><img src="https://img.shields.io/badge/Getting_Started-F59E0B?style=for-the-badge" alt="Getting started" /></a>
<a href="https://github.com/soubhagya-behera/Reachloom"><img src="https://img.shields.io/badge/Repository-GitHub-181717?style=for-the-badge&logo=github&logoColor=white" alt="GitHub repository" /></a>
</p>

<p>
<img src="https://img.shields.io/badge/React_19-087EA4?style=for-the-badge&logo=react&logoColor=white" alt="React 19" />
<img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
<img src="https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
<img src="https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
<img src="https://img.shields.io/badge/Express_5-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express 5" />
<img src="https://img.shields.io/badge/PostgreSQL-336791?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL" />
<img src="https://img.shields.io/badge/Prisma-2D3748?style=for-the-badge&logo=prisma&logoColor=white" alt="Prisma" />
<img src="https://img.shields.io/badge/Node.js_24-5FA04E?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js 24" />
</p>

<p>
<img src="https://img.shields.io/badge/startups-15_indian-6366F1?style=flat-square" alt="15 Indian startups" />
<img src="https://img.shields.io/badge/founders-26-0D9488?style=flat-square" alt="26 founders" />
<img src="https://img.shields.io/badge/evidence_sources-16-06B6D4?style=flat-square" alt="16 evidence sources" />
<img src="https://img.shields.io/badge/matching-deterministic--v1-111827?style=flat-square" alt="Deterministic matching" />
<img src="https://img.shields.io/badge/mail-preview--only_by_default-F59E0B?style=flat-square" alt="Preview-only mail by default" />
</p>

<p>
<a href="#-product-tour">Product Tour</a> •
<a href="#-features">Features</a> •
<a href="#-how-it-works">How It Works</a> •
<a href="#-explainable-matching">Matching</a> •
<a href="#-architecture">Architecture</a> •
<a href="#-getting-started">Getting Started</a> •
<a href="#-api-reference">API</a> •
<a href="#-documentation">Docs</a>
</p>

</div>

> [!IMPORTANT]
> **Local-first, preview-first.** Reachloom runs locally (no public hosted deployment), works end to end without any AI model, and never sends email to real founders. A real send is possible only to the operator's own configured test address when local SMTP is explicitly enabled — see [Email behavior](#-email-behavior).

---

<p align="center">
  <img src="./docs/evidence/screenshots/12-dashboard-populated.png" alt="Reachloom Overview dashboard — profile completeness, top matches with weighted reasons, drafts requiring attention, recent activity and the guided journey" width="920" />
</p>
<p align="center"><b>Overview dashboard</b> — completeness, top score&gt;0 matches with evidence links, drafts needing review, recent activity, and a guided Background → Discover → Review → Track journey, all derived from real data.</p>

## 🎯 What is Reachloom?

Most founder outreach fails for a simple reason: the message has no genuine connection to the person receiving it. Reachloom starts from the other end — **your** background — and works backwards to founders where a real, sourced overlap exists.

| Step | What Reachloom does |
| --- | --- |
| **1 · Background** | Add your background manually or import a CV PDF. Extracted facts are *proposed* until you confirm them. |
| **2 · Discover** | Browse a curated, source-backed directory of 15 Indian startups and 26 founders. |
| **3 · Match** | Rank founders with deterministic, weighted scoring — every point of every score is explained. |
| **4 · Verify** | Open each founder profile and inspect the cited public evidence behind the claims. |
| **5 · Draft** | Generate a short, fact-grounded email draft from confirmed facts and sourced founder/startup facts. |
| **6 · Review** | Edit the draft. Regenerating never overwrites your edits. Preview is the default. |
| **7 · Track** | Record contacted / replied / follow-up states on a named timeline. |

Source-backed founder discovery is deliberately **not** email discovery: knowing a founder exists, with evidence, says nothing about their mailbox. Reachloom stores only addresses a public source actually publishes, never guesses patterns, and never labels any address “verified.”

---

## ✨ Features

<table>
<tr>
<td width="50%" valign="top">

### 🧭 Overview Dashboard & Guided Journey

A computed next step, 6-check profile completeness, real-data metrics, top 3 matches, drafts requiring attention (deep-linked into the editor), recent activity, and a 7-step guided journey whose ticks derive from your actual data.

**🔎 Resume Extraction**

Section-aware PDF text extraction (Education / Experience / Projects / Skills / Certifications / Interests / Open Source) with per-fact confidence. Emails, URLs and phone-like runs are stripped from retained labels; the original PDF is never stored.

</td>
<td width="50%" valign="top">

### 🗂️ Structured Profile, One Workspace

One persistent anonymous workspace per browser owns exactly one profile. Re-saving merges; re-uploading a CV appends *proposed* facts (canonical duplicates skipped, probable updates flagged as conflicts for your decision) instead of replacing your history.

**🏢 Startup Discovery**

A hand-curated directory of 15 Indian startups and 26 founders from public official websites — searchable by company or sector, each card linked to its captured source.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 🎯 Explainable Founder Matching

Deterministic weighted scoring (`deterministic-v1`) over **confirmed** facts only. Founders scoring 0 are excluded from recommendations, and every fired factor shows its weight and evidence link. No opaque model score.

**🧾 Evidence-Backed Founder Profiles**

Bio, experience and startup claims sit next to the captured source title, snippet, URL and capture date — plus an honest note when no contact address is published on the sources used.

</td>
<td width="50%">

### ✉️ Personalized, Grounding-Aware Drafts

Template drafts built from confirmed profile facts, sourced founder/startup text, and humanized match reasons. A grounding list ties claims to evidence IDs or to your own confirmed facts; weak matches get a neutral intro, never an invented “shared thread.”

**🤖 Optional Local AI Polishing**

Ollama (local, loopback-only) may polish wording — never facts, scores or ordering. Output is schema-validated and grounding-checked; anything unacceptable falls back to the template. The actual mode (`template` / `ollama_polished`) is always labelled.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 🕐 Outreach Timeline

Drafted, test-sent, contacted, replied and follow-up states on a timeline that names the founder and startup for every event, with per-status next-action hints.

**🛡️ Privacy-Aware by Design**

Memory-only PDF uploads validated by extension, MIME, magic bytes and a 5 MB cap; only normalized facts are retained. HttpOnly, hash-only session cookies isolate each workspace; Zod validates every API boundary.

</td>
<td width="50%">

### ↩️ Deterministic Fallbacks Everywhere

No Ollama? Template drafts. SMTP disabled? Preview-only. Scanned PDF with no text? Manual entry. Every optional dependency fails safe to a working deterministic path.

**🔐 Preview-First Email**

Test delivery is disabled by default. When explicitly enabled, the only permitted recipient is the operator’s own `TEST_RECIPIENT_EMAIL` — checked before any network call. Founder addresses are never accepted as recipients.

</td>
</tr>
</table>

---

## 📸 Product Tour

Real screenshots from the browser walkthrough in [`docs/evidence/screenshots/`](./docs/evidence/screenshots/) — see [docs/evidence/UI_E2E.md](./docs/evidence/UI_E2E.md) for the full evidence set.

<table>
<tr>
<td width="50%" valign="top">
<img src="./docs/evidence/screenshots/06-matches-ranked.png" alt="Ranked founder matches with relevance scores and weighted reasons" />
<p align="center"><b>Matches</b> — ranked by sourced overlap, each reason weighted and evidence-linked.</p>
</td>
<td width="50%" valign="top">
<img src="./docs/evidence/screenshots/07-founder-profile.png" alt="Founder profile with background and cited evidence panel" />
<p align="center"><b>Founder profile</b> — claims beside their captured public source, with an honest email-evidence note.</p>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<img src="./docs/evidence/screenshots/04-discover.png" alt="Discover directory of curated Indian startups and founders" />
<p align="center"><b>Discover</b> — the full curated directory; ranked-out founders still live here.</p>
</td>
<td width="50%" valign="top">
<img src="./docs/evidence/screenshots/09-outreach-timeline.png" alt="Outreach review editor with evidence panel and timeline" />
<p align="center"><b>Outreach review</b> — edit and save first; test send uses the saved version only.</p>
</td>
</tr>
<tr>
<td width="50%" valign="top" colspan="2">
<img src="./docs/evidence/screenshots/13-dashboard-mobile.png" alt="Reachloom Overview dashboard on a mobile viewport" width="360" />
<p align="center"><b>Responsive</b> — the dashboard and workflow stack cleanly to a 390px mobile viewport.</p>
</td>
</tr>
</table>

---

## 🔄 How It Works

```mermaid
flowchart LR
    subgraph IN["Your background"]
        A[Resume PDF or structured answers]
        B[Proposed facts extracted]
        C{You confirm,<br/>edit, reject}
        A --> B --> C
    end
    subgraph CUR["Curated dataset"]
        D[15 startups · 26 founders<br/>16 evidence sources]
    end
    C -->|Confirmed facts only| E[Deterministic matching<br/>6 weighted factors]
    D --> E
    E --> F[Ranked matches<br/>score &gt; 0 only]
    F --> G[Inspect founder<br/>+ cited evidence]
    G --> H[Fact-grounded draft<br/>template, optional Ollama polish]
    H --> I[You edit &amp; save]
    I --> J{Preview only<br/>or permitted self-test?}
    J -->|Preview · default| K[Nothing sent]
    J -->|Own address only| L[Test send]
    K --> M[Outreach timeline]
    L --> M
```

1. **Add background** — upload a PDF (memory-only, ≤5 MB) or answer structured questions across education, experience, skills and interests. A guarded sample profile can prefill the form without saving anything.
2. **Review facts** — extraction produces *proposed* facts with confidence; ambiguous lines stay low-confidence “needs review.” Nothing feeds matching until you confirm it.
3. **Discover & match** — the matcher scores every founder against your confirmed facts and returns only score&gt;0 candidates, each with weighted, evidence-linked reasons.
4. **Inspect evidence** — every founder claim links to a captured public source.
5. **Draft** — a short email is composed from confirmed facts, sourced founder/startup text and humanized match reasons, with a grounding list. Optional local Ollama polish is validated, or the template stands.
6. **Review & track** — edit, save, then preview (default) or permitted self-test; record contacted / replied / follow-up on the timeline.

---

## 🎯 Explainable Matching

Matching is **deterministic** — version `deterministic-v1`, implemented in [`backend/src/services/matchingService.ts`](./backend/src/services/matchingService.ts). There is no machine-learning ranking and no model-generated score. Ollama never touches matching: it cannot add factors, change weights, scores or order.

| Factor | Max weight | Fires only when (sourced) |
| --- | ---: | --- |
| `shared_skill` | **0.30** | A confirmed skill phrase-matches the founder/startup signal vocabulary (e.g. *venture capital*, *BFSI*, *product management* → *product manager* alias). |
| `sector_interest` | **0.25** | A confirmed interest token appears in the startup’s sector/description/stage text. |
| `shared_experience` | **0.15** | A non-generic experience token overlaps founder text (stopwords and generic words like *engineer/team* never fire). |
| `education_overlap` | **0.10** | A recognized institution token (IIT, IIM, BITS, …) appears in both your education and the founder’s sourced text. |
| `location` | **0.10** | Your profile location and the startup location share a token, both sourced. |
| `stage_fit` | **0.10** | You expressed an early-stage preference and the startup’s sourced stage exists. |

- **Score** = sum of fired weights, clamped to `[0, 1]`. Ties break by score ↓, founder name ↑, founder id ↑ — stable and unit-tested against the real seed.
- **Confirmed facts only.** Projects, certifications and open-source records are displayed and editable, but deliberately do **not** influence matching or draft grounding in v1.
- **Evidence rides along.** Each reason carries its evidence title/URL, so a recommendation can be audited in one click.
- **Honest limits.** This is token/phrase overlap over a small curated corpus — a relevance aid, not a hiring decision and not a guarantee of fit or reply. Paraphrases it doesn’t recognize simply don’t score.

---

## 🏗️ Architecture

```mermaid
flowchart TB
    subgraph Client["Browser · React 19 + TypeScript + Vite SPA"]
        UI[Overview · Background · Discover<br/>Matches · Founder · Outreach]
        TQ[TanStack Query + React Hook Form + Zod]
        UI --> TQ
    end

    subgraph Server["Express 5 + TypeScript API · :4000"]
        R[Routes + Zod validation<br/>thin controllers]
        S[Services<br/>profile · matching · drafts · outreach]
        R --> S
    end

    subgraph Data["PostgreSQL via Prisma"]
        DB[(Startups · Founders · Evidence<br/>Profiles · Facts · Drafts · Events)]
    end

    subgraph Opt["Optional local paths"]
        OL[Ollama · loopback only<br/>draft polishing]
        ML[Nodemailer<br/>own-address test send only]
    end

    TQ -->|REST /api · HttpOnly workspace cookie| R
    S --> DB
    S -. optional .-> OL
    S -. SMTP_ENABLED=true only .-> ML
```

| Component | Responsibility |
| --- | --- |
| `frontend/` React SPA | Five workflow screens + Overview, responsive layouts, loading / error / empty / success states; no matching logic, no direct Ollama/SMTP access |
| Express routes (`backend/src/routes/`) | Zod parse → one service call → mapped response; no Prisma access, no business rules |
| Services (`backend/src/services/`) | Profile facts & CV lifecycle, deterministic ranking, draft composition, outreach state — the Prisma consumers (no separate repository layer; documented deviation in [ARCHITECTURE.md](./ARCHITECTURE.md)) |
| PDF extraction | `pdfjs-dist` text extraction preserving line boundaries, then section-aware deterministic parsing |
| AI adapter | Optional Ollama polish with schema + grounding validation and template fallback |
| Mailer | Nodemailer, disabled unless explicitly enabled; single allowlisted recipient |
| Seed pipeline | Idempotent loader for the curated, provenance-carrying dataset |

Identity is an **anonymous workspace**: a server-issued opaque token in an HttpOnly, `SameSite=Lax` cookie (SHA-256 hash stored server-side), 180-day sliding renewal, exactly one profile per workspace. Clearing cookies loses access to that workspace by design — the UI says so honestly instead of silently pretending recovery.

---

## 🧰 Technology Stack

| Layer | Technologies (from the manifests) |
| --- | --- |
| Frontend | React 19.3 · TypeScript 5.9 (strict) · Vite 6.4 · Tailwind CSS 4.3 · React Router 7.18 · TanStack Query 5.108 · React Hook Form 7.92 · Zod 4.6 · Lucide React |
| Backend | Node.js 24 · Express 5.3 · TypeScript 5.9 (strict) · Zod 4.6 · Helmet 8.3 · CORS · cookie-parser · Multer 2.5 |
| Database | PostgreSQL · Prisma ORM 6.19 (migrations + seed) |
| Resume parsing | `pdfjs-dist` 6.5 (open-source, in-Node) |
| Email | Nodemailer 10.6 — disabled by default, own-address test sends only |
| AI (optional) | Ollama local inference — loopback-only, template fallback mandatory |
| Testing & tooling | Vitest 3.2 · Supertest 7.3 · Testing Library · ESLint 9.39 · GitHub Actions CI |

Third-party licenses are recorded in [NOTICE](./NOTICE). No paid AI APIs, no mandatory API keys, no LICENSE file is present in this repository.

---

## 🗃️ Data & Provenance

The seed dataset in [`backend/prisma/seed-data.json`](./backend/prisma/seed-data.json) is hand-curated from **public official startup websites** — no bulk scraping, no purchased contact lists, no guessed fields.

| Metric | Verified value |
| --- | ---: |
| Indian startups | **15** |
| Founders | **26** |
| Distinct evidence sources | **16** |
| Source-confirmed email candidates | **2** |

- Every startup/founder record carries a source URL, title, capture date and snippet; the seed loader refuses conflicting snippets for one URL (evidence must never be misattributed between co-founders).
- **Email discovery ≠ founder discovery.** Only 2 of 26 founders publish an address on the sources used (Qubera’s co-founders, on Qubera’s own pages). Both are stored once as `source_confirmed` with provenance — **not mailbox-verified, not deliverability-tested, and no email was sent to them.** The other 24 publish no address on those sources, so none is stored or guessed. Syntax/MX checks prove format/domain only and are never presented as verification.
- Full source-by-source audit: [docs/DATASET_VERIFICATION.md](./docs/DATASET_VERIFICATION.md) · method and cost-per-1,000 scenario: [DATA_SOURCING.md](./DATA_SOURCING.md).

---

## 🔌 API Reference

All paths are prefixed with `/api`. JSON everywhere except resume upload (`multipart/form-data`). User-owned routes are scoped by the anonymous-workspace cookie; public startup/founder reads are read-only. Full contract: [API_CONTRACT.md](./API_CONTRACT.md).

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/health` | Liveness + config summary (`status`, `aiMode`, `mailEnabled`, `dbConnected`) |
| GET / POST / PATCH | `/profile` | Read / create-or-merge / update the workspace’s single profile |
| POST | `/profile/resume` | Upload a CV PDF → proposed structured facts in a tracked batch (`retainedFile: false`) |
| POST / PATCH / DELETE | `/profile/facts` · `/profile/facts/:factId` | Add, edit (value/category/structured fields), delete an owned fact |
| POST | `/profile/reset` | **Disabled** — always `410 RESET_DISABLED`; deletes nothing (submission-MVP safeguard) |
| GET | `/startups` · `/startups/:startupId` | Search/paginate the curated directory; startup detail with founders |
| GET | `/founders/:founderId` | Founder profile with cited evidence and email-evidence note |
| GET | `/matches` · `/matches/:founderId/explanation` | Ranked founders (score&gt;0, read-only) / full reason breakdown |
| POST | `/drafts/generate` | Create a draft (existing drafts are returned unchanged — edits are never overwritten) |
| GET / PATCH | `/drafts` · `/drafts/:draftId` | List drafts / edit subject+body (version incremented) |
| POST | `/drafts/:draftId/test-send` | Preview by default; actual send only to `TEST_RECIPIENT_EMAIL` |
| GET | `/outreach/events` | Session-scoped timeline with founder/startup names |
| PATCH | `/outreach/:founderId/state` | Record `contacted` / `replied` / `follow_up` |

```bash
curl http://localhost:4000/api/health
# { "status": "ok", "aiMode": "deterministic", "mailEnabled": false, "dbConnected": true, ... }
```

> `GET /drafts/:draftId` is **PROPOSED, not implemented** — `GET /drafts` returns all of the workspace’s drafts.

---

## 🚀 Getting Started

### Prerequisites

- **Node.js 24+** and **npm 11+**
- **PostgreSQL 14+** (local install; CI uses PostgreSQL 17)

### 1 · Create the database

Create a database named `reachloom` (e.g. in pgAdmin: **Databases → Create → Database…**), then copy the backend env template and fill in **your own** local credentials — never commit the real file:

```bash
cd backend
# Windows PowerShell:  Copy-Item .env.example .env
cp .env.example .env
```

```ini
# backend/.env (gitignored — placeholders only in the committed example)
DATABASE_URL=postgresql://<username>:<password>@localhost:5432/reachloom?schema=public
```

Percent-encode special characters (`@ : / #` …) in your password if present.

### 2 · Backend (terminal 1)

```bash
cd backend
npm install
npx prisma generate
npx prisma migrate deploy
npm run db:seed        # idempotent → {"startups":15,"founders":26,"sources":16,"emailCandidates":2}
npm run dev            # http://localhost:4000 · health: http://localhost:4000/api/health
```

### 3 · Frontend (terminal 2)

```bash
cd frontend
npm install
npm run dev            # http://localhost:5173
```

Local dev needs **no frontend env value**: Vite proxies `/api` to `http://localhost:4000` (see `frontend/vite.config.ts`). Set `VITE_API_URL` only for a split deployment where the API lives on a different origin (see `frontend/.env.example`).

> Both servers must be running — with only the frontend up, pages show connection errors. Open http://localhost:5173 and use **Try with sample profile** (or upload a CV) to see matches quickly; nothing is saved until you explicitly confirm and save.

### Environment variables

| Backend (`backend/.env`) | Default | Notes |
| --- | --- | --- |
| `DATABASE_URL` | — (required) | Your local PostgreSQL URL |
| `PORT` | `4000` | API port |
| `CORS_ORIGIN` | `http://localhost:5173` | Comma-separated; non-production loopback origins are also allowed locally |
| `OLLAMA_ENABLED` | `false` | Optional local polishing only |
| `OLLAMA_BASE_URL` | `http://127.0.0.1:11434` | Loopback enforced when enabled |
| `OLLAMA_MODEL` | *(unset)* | Required for polish; unset ⇒ template mode |
| `OLLAMA_TIMEOUT_MS` | `4000` | Fail-fast, then template fallback |
| `SMTP_ENABLED` | `false` | `false` ⇒ preview-only, no network send |
| `TEST_RECIPIENT_EMAIL` | *(unset)* | Your **own** address; the only permitted real recipient |

Frontend secrets never exist: only the non-secret `VITE_API_URL` may be set, and only for split deployments.

### Root scripts

```bash
npm run lint        # frontend + backend ESLint
npm run typecheck   # frontend + backend TypeScript (strict)
npm test            # Vitest, frontend then backend (backend tests need a reachable test database)
npm run build       # Vite production build + backend tsc
# handy splits: npm run dev:frontend · npm run dev:backend · npm --prefix backend run db:seed
```

GitHub Actions (`.github/workflows/ci.yml`) runs the same gates against a PostgreSQL 17 service: install → Prisma generate → lint → typecheck → migrate deploy → seed → test → build.

---

## ✉️ Email Behavior

Preview-first, always:

- **Default:** `POST /drafts/:id/test-send` returns `{ sent: false, mode: "preview" }` and makes **no network call**. Previews record nothing.
- **Opt-in send:** only when `SMTP_ENABLED=true`, `TEST_RECIPIENT_EMAIL` is set, **and** the requested recipient equals that own address (case-insensitive) — otherwise `403 RECIPIENT_NOT_ALLOWED` before any SMTP call. Founder addresses are never accepted.
- Unsaved edits cannot be test-sent: the editor disables Test send until edits are saved, so the saved version is what any send uses.
- Actual SMTP self-delivery is operator-configured and mock-tested in the suite; it is **not** claimed as verified end-to-end delivery. No email has been sent to real founders.

---

## 🛡️ Security & Privacy

Verified safeguards (see [SECURITY.md](./SECURITY.md) for the full threat model — no absolute “fully hardened” claims are made):

- **Upload validation:** `.pdf` extension + `application/pdf` MIME + `%PDF` magic bytes, 1 B–5 MB cap, memory storage, single file. Unsupported type → `415`, fake PDF → `422`.
- **Original CV never retained.** Only normalized, proposed facts are stored; emails/URLs/phone-like runs are stripped from retained labels, and CV text is never logged. Batch records hold counts, timestamps and the sanitized filename basename only.
- **Workspace isolation:** opaque token cookie (`HttpOnly`, `SameSite=Lax`, `Secure` in production), SHA-256 hash stored server-side, every user-owned query scoped and ownership-checked. Cross-workspace reads/writes return `404`.
- **Ollama loopback:** when enabled, `OLLAMA_BASE_URL` must resolve to `127.0.0.1` / `localhost` / `::1`, enforced at startup.
- **Boundaries:** Zod validation on every body/query/param, Helmet headers, allowlisted CORS (loopback tolerated only outside production), Prisma parameterized queries, React-escaped rendering, env-only secrets.
- **Reset disabled:** `POST /api/profile/reset` always returns `410` and there is no UI control — a submission-MVP safeguard after a forensic incident; nothing is silently deleted.

---

## 🧪 Verification Status

- **This audit (directly observed):** root `typecheck` PASS, root `lint` PASS, frontend tests **44/44 PASS** (5 files). Backend tests were **not** re-run in this audit — they require a database, and the local `.env` points at the personal database, so they were left untouched.
- **Recorded evidence:** [PROJECT_STATUS.md](./PROJECT_STATUS.md) records the latest full gates against an isolated scratch database — backend **83/83**, frontend **44/44**, typecheck/lint/production build PASS, migrations applied, seed idempotent at 15/26/16/2 — plus deterministic and Ollama-mode API walkthroughs and a 30-step browser UI walkthrough. Treat those as recorded, not re-executed here.
- CI mirrors the gates on every push/PR to `main`/`feat/**` with a temporary PostgreSQL service.

---

## ⚠️ Limitations & Project Status

Honest constraints, verified in code:

- **Runs locally.** GitHub-link submission is the supported path; no public hosted deployment is currently available.
- **Ollama is optional.** The app is fully functional in deterministic template mode; polish requires a local Ollama model and loopback configuration.
- **Email is preview-first.** Real sends go only to your configured own address; founder emails are neither discovered at scale nor verified, and none are sent.
- **Tiny, curated corpus.** 15 startups / 26 founders is a credible sample, not coverage. Matching is a transparent heuristic over sourced text — relevant-founder shortlists are a relevance aid, never a guarantee. Projects/certifications/open-source profile records don’t affect matching in v1.
- **No account recovery.** Clearing browser cookies/storage (or 180 days unused) permanently loses workspace access; old rows stay in the DB but unreachable. Profile reset is disabled (`410`).
- **PDF limits:** text-based PDFs only (no OCR for scanned CVs — manual entry is the fallback); ambiguous extraction stays low-confidence for your review.
- **No LICENSE file** is present. Third-party dependency licenses: [NOTICE](./NOTICE).

---

## 🗂️ Project Structure

```text
Reachloom/
├── frontend/                  # React 19 + TypeScript + Vite SPA
│   ├── src/pages/             # Dashboard · Profile(Background) · Discover · Matches · Founder · Outreach
│   ├── src/components/ui.tsx  # hand-rolled UI primitives (no shadcn/ui)
│   ├── src/lib/               # api client · dashboard derivations · sample profile
│   └── public/favicon.svg
├── backend/                   # Express 5 + TypeScript API
│   ├── src/routes/            # health · profile · discovery · matching · drafts · outreach
│   ├── src/services/          # extraction · matching · drafts(+AI) · outreach · profile
│   ├── src/middleware/        # anonymous-workspace session · centralized errors
│   ├── prisma/                # schema · migrations · seed.ts + seed-data.json (15/26/16/2)
│   └── tests/                 # Vitest + Supertest (matching, extraction, drafts, security, workspace…)
├── docs/evidence/screenshots/ # real browser-walkthrough screenshots used above
├── .github/workflows/ci.yml   # lint · typecheck · migrate · seed · test · build (PostgreSQL service)
└── README.md
```

---

## 📚 Documentation

| Document | What it covers |
| --- | --- |
| [ARCHITECTURE.md](./ARCHITECTURE.md) | System context, components, flows, failure paths, workspace lifecycle |
| [API_CONTRACT.md](./API_CONTRACT.md) | Implemented REST endpoints, validation, errors, pagination |
| [DATA_MODEL.md](./DATA_MODEL.md) | Prisma schema, constraints, migrations |
| [AI_STRATEGY.md](./AI_STRATEGY.md) | Extraction, deterministic matching weights, grounding, Ollama fallbacks |
| [DATA_SOURCING.md](./DATA_SOURCING.md) | Curation method, email-evidence tiers, cost-per-1,000 methodology |
| [SECURITY.md](./SECURITY.md) | Threat model and verified controls |
| [DECISIONS.md](./DECISIONS.md) | ADRs — including preview-only mail, optional Ollama, disabled reset |
| [DEVELOPMENT.md](./DEVELOPMENT.md) | Phased plan and gates |
| [PROJECT_STATUS.md](./PROJECT_STATUS.md) | Living status, recorded evidence, blockers, next action |
| [docs/DATASET_VERIFICATION.md](./docs/DATASET_VERIFICATION.md) | Source-by-source dataset audit (15/15 startups, 26/26 founders) |
| [docs/REQUIREMENTS_TRACEABILITY.md](./docs/REQUIREMENTS_TRACEABILITY.md) | Requirement → implementation → evidence map |
| [docs/evidence/UI_E2E.md](./docs/evidence/UI_E2E.md) | Browser walkthrough report behind the screenshots |

---

<div align="center">

### 🧵 Reachloom

**Find the right founders. Start meaningful conversations.**

<p>
<a href="https://github.com/soubhagya-behera/Reachloom"><img src="https://img.shields.io/badge/GitHub-soubhagya--behera%2FReachloom-181717?style=for-the-badge&logo=github&logoColor=white" alt="Reachloom on GitHub" /></a>
</p>

<p><sub>Built as an original implementation from a minimal brief. No proprietary implementation, data or assets were copied; founder/startup facts come from the cited public sources only. No email is sent to real founders — ever.</sub></p>

</div>
