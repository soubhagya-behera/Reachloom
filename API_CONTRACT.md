# API_CONTRACT.md — planned REST contract

Routes marked IMPLEMENTED were verified on 2026-12-05; new routes are labelled PROPOSED until implemented. All paths are prefixed with `/api`.

## Conventions

- JSON requests/responses except `POST /profile/resume` (multipart/form-data).
- All request bodies and query strings are validated with Zod in the backend.
- Client-side validation mirrors the backend but is never authoritative.
- Timestamps are ISO 8601 UTC strings. IDs are UUID strings.
- Pagination query: `page` (default 1, min 1), `limit` (default 20, max 100).
- Paginated response: `{ "items": [...], "page": 1, "limit": 20, "total": 42 }`.
- Error shape: `{ "error": { "code": "VALIDATION_ERROR", "message": "...", "details": [...], "requestId": "uuid" } }`.
- User-owned routes are authenticated by the anonymous demo session cookie (no accounts, no bearer token) ([ADR-009](./DECISIONS.md#adr-009--single-user-demo-no-production-authentication)).
- No route sends to arbitrary recipients; preview is the default and the only actual-send route checks `TEST_RECIPIENT_EMAIL`.
- User-owned routes are scoped by the anonymous demo session cookie (`HttpOnly`, `SameSite`); public seed routes are read-only.

## Routes

| Status | Method | Path | Purpose |
| --- | --- | --- | --- |
| IMPLEMENTED 2026-12-05 | GET | `/health` | Liveness and config summary (no secrets) |
| IMPLEMENTED 2026-12-05 | GET | `/profile` | Current user profile with facts |
| IMPLEMENTED 2026-12-05 | POST | `/profile` | Create profile from manual answers |
| PROPOSED | PATCH | `/profile` | Update profile fields (not implemented; facts are edited individually) |
| IMPLEMENTED 2026-12-05 | POST | `/profile/facts` | Add a confirmed fact |
| IMPLEMENTED 2026-12-05 | POST | `/profile/resume` | Upload PDF, extract facts, do not retain file |
| IMPLEMENTED 2026-12-05 | PATCH | `/profile/facts/:factId` | Correct or confirm an extracted fact |
| IMPLEMENTED 2026-12-05 | DELETE | `/profile/facts/:factId` | Remove an incorrect fact |
| IMPLEMENTED 2026-12-05 | GET | `/startups` | Search/paginate curated startups |
| IMPLEMENTED 2026-12-05 | GET | `/startups/:startupId` | Startup detail with founders |
| IMPLEMENTED 2026-12-05 | GET | `/founders/:founderId` | Founder profile with evidence |
| IMPLEMENTED 2026-12-05 | GET | `/matches` | Ranked founders with reasons |
| IMPLEMENTED 2026-12-05 | GET | `/matches/:founderId/explanation` | Full reason breakdown for one founder |
| IMPLEMENTED 2026-12-05 | POST | `/drafts/generate` | Create a draft for one founder |
| IMPLEMENTED 2026-12-05 | GET | `/drafts` | List drafts with state |
| PROPOSED | GET | `/drafts/:draftId` | Draft detail (not implemented; `GET /drafts` returns all drafts) |
| IMPLEMENTED 2026-12-05 | PATCH | `/drafts/:draftId` | Edit subject/body (user review step) |
| IMPLEMENTED 2026-12-05 | POST | `/drafts/:draftId/test-send` | Preview by default; actual send only to `TEST_RECIPIENT_EMAIL` |
| IMPLEMENTED 2026-12-05 | GET | `/outreach/events` | Timeline of outreach events |
| IMPLEMENTED 2026-12-05 | PATCH | `/outreach/:founderId/state` | Set contacted/replied/follow_up state |

## Request/response examples

### `GET /health`

```json
{ "status": "ok", "aiMode": "deterministic", "mailEnabled": false, "dbConnected": true, "startedAt": "2026-12-06T08:00:00.000Z" }
```

### `POST /profile`

Request:

```json
{
  "headline": "Product engineer interested in consumer AI",
  "location": "Bengaluru",
  "summary": "Built two small products; looking for an early-stage team.",
  "facts": [
    { "kind": "education", "label": "B.Tech, Computer Science", "detail": "2020-2024" },
    { "kind": "experience", "label": "Frontend intern", "detail": "6 months, React" },
    { "kind": "skill", "label": "TypeScript" },
    { "kind": "interest", "label": "consumer AI" }
  ]
}
```

Response `201`:

```json
{
  "id": "uuid",
  "headline": "Product engineer interested in consumer AI",
  "location": "Bengaluru",
  "summary": "Built two small products; looking for an early-stage team.",
  "facts": [
    { "id": "uuid", "kind": "skill", "label": "TypeScript", "detail": null, "confidence": 1 }
  ],
  "createdAt": "2026-12-06T08:00:00.000Z"
}
```

Validation: `headline` 1–160 chars; `location` optional ≤120; `summary` ≤2000; `facts` max 100; `kind` enum `education|experience|skill|interest`; `label` 1–200; `detail` optional ≤500; `confidence` server-controlled.

### `POST /profile/resume`

`multipart/form-data`: field `file`.

Validation: extension `.pdf`; MIME `application/pdf`; size 1 byte–5 MB; magic bytes `%PDF`; filename is never used as data or as a storage path; file parsed in memory or a short-lived temp file deleted in `finally`.

Response `201` (implementation shape): the created profile with its proposed facts, each retaining the extractor's confidence; PDF line boundaries are preserved via pdfjs `hasEOL`, and emails/URLs/phone numbers are stripped from retained fact labels:

```json
{
  "profile": {
    "id": "uuid",
    "headline": "Resume background",
    "source": "resume",
    "facts": [
      { "id": "uuid", "kind": "education", "label": "B.Tech, Computer Science", "confidence": 0.6, "confirmed": false },
      { "id": "uuid", "kind": "skill", "label": "typescript", "confidence": 0.8, "confirmed": false }
    ]
  },
  "extractedFrom": "resume",
  "retainedFile": false
}
```

All extracted items are **proposed facts** until the user confirms them in the UI; a low-confidence item is never asserted as truth. Ranking uses confirmed facts only.

### `GET /startups?search=ai&sector=consumer&page=1&limit=20`

```json
{
  "items": [
    {
      "id": "uuid",
      "name": "Example Startup",
      "sector": "consumer AI",
      "stage": "early",
      "location": "Bengaluru",
      "description": "Public-description-style summary from a cited source.",
      "sourceIds": ["uuid"]
    }
  ],
  "page": 1,
  "limit": 20,
  "total": 12
}
```

`search` ≤100 chars, `sector` optional enum-free string ≤80, `stage` optional. No live fetching from source URLs.

### `GET /founders/:founderId`

```json
{
  "id": "uuid",
  "name": "Public Founder Name",
  "role": "Co-founder & CEO",
  "startup": { "id": "uuid", "name": "Example Startup", "sector": "consumer AI" },
  "bio": "Sourced summary, not invented.",
  "experience": ["Sourced role at a sourced company"],
  "background": "Sourced background details, never invented.",
  "evidence": [
    {
      "id": "uuid",
      "type": "official_website",
      "title": "About page",
      "url": "https://example.in/about",
      "capturedAt": "2026-12-05T00:00:00.000Z",
      "snippet": "Short quoted fragment."
    }
  ],
  "emailCandidates": [
    { "id": "uuid", "email": "name@example.in", "status": "source_confirmed", "confidence": 1 }
  ],
  "emailNote": "Source-backed only. Not mailbox-verified; syntax and MX checks do not prove deliverability."
}
```

### `GET /matches?limit=20&page=1`

Read-only: computes the ranking in memory from the session's latest profile **confirmed** facts and writes nothing to the database. Only founders with score > 0 are returned (zero-overlap founders remain browsable in `GET /startups`). Ties break by score desc, founder name asc, founder id asc.

```json
{
  "items": [
    {
      "founderId": "uuid",
      "founderName": "Public Founder Name",
      "role": "Co-founder & CEO",
      "startupId": "uuid",
      "startupName": "Example Startup",
      "sector": "consumer AI",
      "stage": "seed",
      "location": "Bengaluru",
      "score": 0.55,
      "reasons": [
        {
          "factor": "shared_skill",
          "label": "Shared skill: Venture capital",
          "weight": 0.3,
          "evidenceId": "uuid",
          "evidence": { "id": "uuid", "title": "About page", "url": "https://example.in/about" }
        },
        {
          "factor": "sector_interest",
          "label": "Your interest in consumer matches Example Startup",
          "weight": 0.25,
          "evidenceId": "uuid",
          "evidence": { "id": "uuid", "title": "About page", "url": "https://example.in/about" }
        }
      ],
      "explanation": "Recommended because shared skill: Venture capital; ..."
    }
  ],
  "page": 1,
  "limit": 20,
  "total": 12
}
```

`GET /matches/:founderId/explanation` recomputes the same breakdown live for one founder (no prior `/matches` call required). Score is deterministic, in `[0,1]`, and fully explained by `reasons`; weights are defined in [AI_STRATEGY.md](./AI_STRATEGY.md). Ollama never changes scores or reasons.

### `POST /drafts/generate`

Request: `{ "founderId": "uuid", "tone": "concise" }`; `tone` enum `concise|warm|direct`, default `concise`.

The opening overlap sentence is built from the founder's actual match reasons; with no genuine overlap the template makes no overlap claim. If a draft already exists for this profile+founder, the stored draft is returned unchanged with `existingDraft: true` — regeneration never silently overwrites user edits.

Response `201`:

```json
{
  "id": "uuid",
  "founderId": "uuid",
  "subject": "Re: building in consumer AI",
  "body": "Hi ... A shared thread stood out: shared skill: Venture capital. ... Best regards",
  "grounding": [
    { "claim": "Example Startup description", "evidenceId": "uuid" },
    { "claim": "Public Founder Name role and background", "evidenceId": "uuid" },
    { "claim": "Your confirmed profile facts (headline, skills and interests)", "evidenceId": null },
    { "claim": "Match reason: Shared skill: Venture capital", "evidenceId": "uuid" }
  ],
  "status": "drafted",
  "mode": "template",
  "existingDraft": false
}
```

`mode` is `template` or `ollama_polished`. If Ollama fails or is disabled, `mode` is `template` and the request still succeeds.

### `PATCH /drafts/:draftId`

Request: `{ "subject": "string 1..200", "body": "string 1..5000" }`.
Response `200`: the updated draft with `version` incremented and `updatedAt`.

### `POST /drafts/:draftId/test-send`

Request: `{ "to": "user@example.com" }`. Default behaviour is preview-only (no network send); a real send requires explicit local SMTP opt-in.

- If `SMTP_ENABLED=false` or `TEST_RECIPIENT_EMAIL` is unset → `200 { "sent": false, "mode": "preview", "preview": { subject, body } }`; no network call.
- If `to` does not equal `TEST_RECIPIENT_EMAIL` (case-insensitive) → `403 RECIPIENT_NOT_ALLOWED` before any network call.
- Otherwise send and append a `test_sent` outreach event; response `200` `{ "sent": true, "to": "user@example.com", "eventId": "uuid" }`.
- No founder email is accepted by this route.

### `PATCH /outreach/:founderId/state`

Request: `{ "state": "contacted|replied|follow_up", "note": "optional <=500" }`.
Response `200`: `{ "founderId": "uuid", "state": "contacted", "events": [...] }`.
`drafted` and `test_sent` are appended automatically by their own routes; clients cannot fabricate them here.

### `GET /outreach/events`

Query: `founderId` optional, plus pagination. Response is a paginated list of `{ id, founderId, draftId, type, occurredAt, note }` ordered newest first.

## Status codes

| Code | Meaning |
| --- | --- |
| 200 | Success |
| 201 | Created |
| 400 | Zod validation failure (`VALIDATION_ERROR`) |
| 401 | Missing/invalid operator token when configured (`UNAUTHORIZED`) |
| 403 | Forbidden (mail disabled, recipient not allowed) |
| 404 | Unknown resource (`NOT_FOUND`) |
| 413 | Upload too large (`PAYLOAD_TOO_LARGE`) |
| 415 | Unsupported media type (`UNSUPPORTED_MEDIA_TYPE`) |
| 422 | Semantic rejection (e.g., unextractable PDF) (`UNPROCESSABLE_ENTITY`) |
| 429 | Too many send attempts (`RATE_LIMITED`) |
| 500 | Unexpected error (`INTERNAL_ERROR`) |
| 503 | Database/AI dependency unavailable where required (`DEPENDENCY_UNAVAILABLE`) |

## Validation rules summary

- No unvalidated query, param or body reaches a service.
- URLs are display-only strings in MVP; the server does not fetch user-supplied URLs.
- Emails are checked for syntax only and stored with an explicit evidence status; never labelled verified.
- All array endpoints are paginated; all text fields have upper bounds.
