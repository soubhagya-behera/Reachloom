# Architecture

Reachloom is a two-tier app: a React single-page frontend and an Express REST API backed by PostgreSQL (via Prisma). The browser only talks to the API; the API never exposes the database, the local model, or SMTP directly to the client.

```mermaid
flowchart LR
    U[User / operator] --> FE[React SPA - Vite]
    FE --> API[Express REST API]
    API --> SV[Services: profile, matching, drafts, outreach, discovery]
    SV --> DB[(PostgreSQL via Prisma)]
    SV -. optional .-> AI[Ollama - local only]
    SV -. disabled by default .-> MAIL[Nodemailer SMTP]
    MAIL --> OWN[Operator's own test address only]
    OP[Operator seed script] --> DB
    SRC[Public startup/founder sources] --> OP
```

## Components

- **Frontend** (`frontend/`): React + TypeScript (strict), Vite, Tailwind. Renders the overview dashboard, background/profile, discover, matches, founder profile, and outreach screens. All state arrives from the API via TanStack Query; there is no matching or mailing logic in the browser.
- **Backend routes** (`backend/src/routes/`): thin controllers that parse and validate input (Zod) and delegate to one service method each.
- **Backend services** (`backend/src/services/`):
  - `profileService` + `extractionService` — manual profile CRUD; PDF text extraction (`pdfjs-dist`) and deterministic, section-aware fact extraction as reviewable proposals. Uploaded files are validated (PDF type/size/magic bytes) and never retained; emails and phone numbers are stripped from extracted labels.
  - `matchingService` — deterministic ranking (below). Computed live from confirmed facts; no stored scores are trusted.
  - `discoveryService` — read-only startup/founder browsing over the seeded dataset.
  - `draftService` + `aiService` — grounded template drafts, optional Ollama polish, grounding validation (below).
  - `outreachService` — the only place email can be sent (below), plus append-only outreach events and manual states (contacted / replied / follow_up).
- **Database** (`backend/prisma/`): PostgreSQL schema, versioned migrations, and a curated seed (`seed-data.json` + `seed.ts`) of 15 startups, 26 founders, 16 evidence sources, and 2 source-confirmed email candidates.
- **Sessions:** no accounts. Each browser gets an anonymous workspace identified by an HttpOnly cookie; only the token hash is stored server-side (`DemoSession`, 180-day sliding expiry). All user-owned reads/writes are filtered by workspace, and each workspace owns exactly one profile. Public seed data is shared and read-only.

## Data flow

1. The user adds a background manually or uploads a CV. Extraction proposes facts (education, experience, projects, skills, certifications, interests, open-source) with confidence; nothing is used for matching until the user confirms it.
2. `GET /matches` scores every founder against the confirmed facts and returns only founders with a score above 0, each with weighted reasons and evidence links.
3. Generating a draft fills a template from confirmed facts, sourced founder/startup text, and the founder's actual match reasons. The draft is stored with its generation `mode` (`template` or `ollama_polished`) and grounding references; regenerating returns the stored draft instead of overwriting edits.
4. The user edits and saves the draft (each save increments its version). Test-send and outreach-state changes append events to the timeline.

## Matching

Deterministic weighted scoring (`deterministic-v1`), score in [0, 1]:

| Factor | Weight | Signal |
|---|---|---|
| Shared skill | 0.30 | A profile skill appears in sourced founder/startup text |
| Sector interest | 0.25 | A profile interest token matches the startup sector/description |
| Shared experience | 0.15 | A non-generic experience token overlaps founder text |
| Education overlap | 0.10 | A recognised institution token (IIT, BITS, …) appears in founder text |
| Location | 0.10 | Profile and startup locations share a token |
| Stage fit | 0.10 | An early-stage interest matches a sourced startup stage |

Stopwords and generic role words never fire a factor. Ties break by score, then founder name, then founder ID — ordering is stable and testable. The model never touches matching: it cannot add factors, change weights, scores, or order.

## Draft generation

1. A slot-based template assembles the email from confirmed facts and sourced text. The overlap sentence is built from real match reasons (only a genuine shared skill or sector interest produces an overlap claim); with no reasons, the draft makes no overlap claim at all.
2. If Ollama is enabled (`OLLAMA_ENABLED=true`, a model set, loopback endpoint), `aiService.polishDraft` asks the model to rewrite the template using only the supplied facts, returning strict JSON (`subject`, `body`).
3. The rewrite is accepted only if it passes Zod bounds and a grounding check: no `Re:` subjects, no email addresses or links, no "verified/guaranteed" claims, no internal matching terminology, and every proper noun must appear in the allowed facts. Any failure — disabled, unreachable, timeout, invalid output — falls back to the template. The actual mode used is stored and shown in the UI.

## Email safety boundary

`POST /api/drafts/:draftId/test-send` is the only route that can send mail, and it is preview-only by default:

- If `SMTP_ENABLED` is not `true` or `TEST_RECIPIENT_EMAIL` is unset, it returns a preview (`sent: false`) and makes no network call.
- Otherwise the requested recipient must equal `TEST_RECIPIENT_EMAIL` (case-insensitive) or the request is refused with 403 before any transport is created. The actual SMTP recipient is taken from the environment, never from the request or from founder data.
- A `test_sent` event and status change are recorded only after a successful send; transport failures record nothing.

Founder addresses from the dataset are display-only evidence and are never used as recipients.

## Failure behaviour

| Failure | Behaviour |
|---|---|
| Ollama disabled, unreachable, timed out, or invalid output | Template draft (`mode: template`); request still succeeds |
| Unknown/invalid upload | Rejected with a typed error; no file retained |
| Wrong test-send recipient | 403 before any SMTP call |
| SMTP transport failure | Error returned; no `test_sent` event, draft status unchanged |

## Configuration

Environment variables only (see the `Configuration` table in [README.md](./README.md)); secrets live in the gitignored `backend/.env`, and only non-secret values may use a `VITE_` prefix. The Ollama endpoint, when enabled, must resolve to a loopback host.
