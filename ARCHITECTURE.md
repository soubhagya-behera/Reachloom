# ARCHITECTURE.md — system architecture (implemented)

All components below are **implemented** as of the 2026-12-06 P0 correction sprint, with one documented deviation: there is no separate repository layer (services call Prisma directly; see Components). See [PROJECT_STATUS.md](./PROJECT_STATUS.md) for verified evidence.

## Terminology

- **User** — the person adding their background and reviewing drafts (single-user demo).
- **Founder** — a founder of an Indian startup in the curated pool.
- **Startup** — an Indian startup record in the pool.
- **Evidence source** — an attributable public source URL with capture date and snippet.
- **Profile fact** — a normalized education/experience/skill/interest fact, linked to an evidence source where applicable.
- **Candidate** — a founder/startup pair under evaluation for a user profile.
- **Match reason** — an explainable factor with weight and supporting evidence.
- **Outreach draft** — an editable subject/body pair for a candidate.
- **Outreach event** — an immutable state transition (drafted, test_sent, contacted, replied, follow_up).

## System context

```mermaid
flowchart LR
    U[User / operator] --> FE[Reachloom SPA - React + Vite]
    FE --> API[Express REST API]
    API --> DB[(PostgreSQL via Prisma)]
    API --> SV[Services: profile, matching, drafts, outreach]
    SV --> DB
    SV --> AI[Ollama adapter - optional local]
    SV --> MAIL[Nodemailer - disabled by default]
    MAIL --> OWN[User's own test address only]
    OP[Operator: seed pipeline] --> DB
    SRC[Public startup/founder sources] --> OP
    FE --> API
```

Boundaries:

- The browser never talks to PostgreSQL, Ollama or SMTP directly.
- Only the API writes to the database; only services contain business rules.
- Controllers parse validated input and call exactly one service method.
- Services are the Prisma consumers. A separate repository layer was specified in earlier drafts but not built in the deadline scope — recorded as known debt, not claimed as implemented.
- The seed pipeline is an operator script, not an HTTP endpoint.

## Components

| Component | Responsibility | Must not do |
| --- | --- | --- |
| `frontend/` React SPA | Render five workflow screens, hold form state, call API via TanStack Query | Contain matching logic, call Ollama/SMTP, trust client-side validation alone |
| Express routes | Parse Zod-validated requests, call services, map errors | Access Prisma directly, contain business rules |
| Services | Profile facts, deterministic ranking, draft composition, outreach state; the only Prisma consumers | Fetch arbitrary URLs, send to arbitrary recipients |
| PDF extraction adapter | Extract plain text from validated uploads | Retain the original CV, trust filenames |
| AI adapter (Ollama) | Optional structured extraction/phrasing | Invent facts, change deterministic scores, be a hard dependency |
| Mailer (Nodemailer) | One test send to the configured owner address | Send to founders, bulk send, enable itself by default |
| Seed pipeline | Load curated startups/founders/evidence with provenance | Scrape against site rules, invent emails |

## Request flow (example: rank founders)

```mermaid
sequenceDiagram
    participant U as User
    participant FE as SPA
    participant API as Express route
    participant S as Matching service
    participant R as Repository
    participant A as Ollama adapter (optional, drafts only)
    U->>FE: Open /matches
    FE->>API: GET /api/matches?limit=20&page=1
    API->>API: Zod parse query + session scope
    API->>S: rankFounders(sessionId, limit, page)
    S->>R: load confirmed profile facts + founders/startups/sources
    R-->>S: facts, candidates, evidence
    S->>S: deterministic weighted scoring + reasons (in memory; GET writes nothing)
    S-->>API: ranked candidates with reasons (score > 0 only)
    API-->>FE: 200 { items, page, limit, total }
    FE-->>U: ranked cards with weighted reasons and evidence links
```

## Data flow

1. Background: manual answers or validated PDF → extracted plain text → facts → database. Original file is discarded after extraction.
2. Sourcing: operator curates public sources → seed file → startup/founder/evidence records.
3. Ranking: facts + startup/founder attributes → score + reason objects → UI.
4. Drafting: facts + top reasons + evidence snippets → template or optional Ollama phrasing → draft stored → user edits.
5. Test delivery: edited draft → recipient allowlist check → Nodemailer → outreach event `test_sent`.
6. Tracking: user actions → outreach events → timeline view.

## Deployment topology

Primary submission path: GitHub repository with setup steps in [README.md](./README.md).
Stretch path, only if time and accounts permit:

```mermaid
flowchart LR
    B[Browser] --> V[Vercel: static React SPA]
    V --> E[Separate Express API host]
    E --> P[Hosted PostgreSQL]
    E -.optional.-> O[Ollama runtime]
    E -.optional, disabled by default.-> S[SMTP provider]
```

- Frontend build: `vite build`, static assets on Vercel.
- API: `npm run start` on a Node host; environment variables only, never committed.
- Database from day one is also usable locally; no code assumes a hosted DB.

## Failure paths

| Failure | Behaviour | User-visible result |
| --- | --- | --- |
| Invalid upload type/size/extension | Reject before parsing; no temp file retained | Clear validation error |
| PDF has no extractable text | Fall back to manual entry | Message: "Paste your background instead" |
| Ollama unavailable or times out | Deterministic template/scoring path continues | No functional loss; optional polish skipped |
| Ollama returns invalid structured output | Zod rejects; use deterministic result; log without PII | No invented facts shown |
| SMTP disabled or recipient not allowed | Refuse send before any network call | Explicit "test send disabled / recipient not allowed" |
| DB unavailable | Centralized error handler returns 503; no partial writes | Retryable error state |
| Unknown route or bad Zod payload | 404 / 400 with documented error shape | Stable error component |
| Source URL unreachable | Evidence still displayable from stored provenance; no live fetch in MVP | Cached snippet shown, link may fail |

## Non-goals for this phase

Multi-tenant auth, queue workers, background jobs, vector database, analytics, real founder outreach, SSR, live scraping.
