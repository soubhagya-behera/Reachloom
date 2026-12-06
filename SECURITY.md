# SECURITY.md — threat model and controls

Scope: the isolated anonymous-session demo. See [ARCHITECTURE.md](./ARCHITECTURE.md) and the 2026-12-05 approvals [ADR-016](./DECISIONS.md#adr-016--preview-only-email-default), [ADR-019](./DECISIONS.md#adr-019--isolated-anonymous-demo-sessions), [ADR-022](./DECISIONS.md#adr-022--hosting-targets).

The Status column in the threat table is the Phase 0 design snapshot. Current implemented status, findings and fixes are recorded in [PROJECT_STATUS.md](./PROJECT_STATUS.md#security-audit-2026-12-05) (Phase 4 audit).

## Assets

- User's CV text and extracted personal facts (PII).
- Curated public startup/founder data and evidence snippets.
- Outreach drafts and state.
- Operator token and optional SMTP credentials.
- Ollama endpoint configuration.

## Threats and controls

| Area | Threat | Control | Status |
| --- | --- | --- | --- |
| CV upload | Malicious/oversized file, ZIP bomb, path traversal via filename | Allow only `.pdf` extension, MIME `application/pdf`, 1 B–5 MB, verify `%PDF` magic bytes; generate server-side IDs; never use client filename as a path; delete temp files in `finally` | Proposed |
| CV upload | Hidden PII retained longer than needed | Store only extracted normalized facts; mark unconfirmed; do not persist the original file; no CV text in logs | Proposed |
| CV parsing | Text from PDF injected into prompts | Treat extracted text as untrusted data, wrap in delimiters, never as instructions; cap length; no tool access from AI output | Proposed |
| SSRF | User-supplied URL fetched by server | MVP fetches **no** user-supplied URLs; evidence URLs are display-only; any future fetch needs scheme allowlist, DNS resolution check, private-IP block, timeout and size cap | Proposed |
| XSS | Malicious snippet/draft rendered in SPA | React escapes by default; no `dangerouslySetInnerHTML`; sanitize any HTML if ever introduced; Zod bounds on all strings | Proposed |
| SQL injection | Untrusted input in queries | Prisma parameterized queries only; no string-built SQL; raw queries prohibited without review | Proposed |
| Access control | One visitor seeing another's resume/profile/drafts | Anonymous workspace: opaque random token in an `HttpOnly`, `SameSite=Lax` cookie (`Secure` in production); only its SHA-256 hash stored in `DemoSession`; **all user-owned reads/writes filtered by `sessionId`** and ownership-checked per fact/draft; one profile per workspace (unique `sessionId`); public seed data read-only. Implemented and regression-tested 2026-12-06 ([ADR-023](./DECISIONS.md#adr-023--persistent-anonymous-workspace-with-exactly-one-profile-2026-12-06)) | Implemented |
| Authentication | Credential stuffing / session theft | No accounts or passwords; random 32-byte token; 180-day sliding expiry; token hash stored, raw token never logged or placed in localStorage (only a non-sensitive "workspace seen" marker, no token/id); no secrets in client bundle. Clearing cookies loses the workspace — stated honestly in UI, old rows unreachable by design | Implemented |
| Email abuse | Sending to real founders, bulk send, open relay | **Preview-only by default**; actual send only when operator explicitly enables local SMTP; recipient must equal `TEST_RECIPIENT_EMAIL`; single-recipient endpoint; no founder address accepted; hosted demo never sends to founders | Approved, to implement |
| Email content | Draft containing invented or sensitive claims | Grounding map ties claims to evidence IDs; user must review/edit; optional AI cannot introduce new facts (Zod schema + validator) | Proposed |
| Secrets | API keys/SMTP creds in repo or logs | Env vars only; `.env*` in `.gitignore`; example file contains placeholders; error handler never logs env or request bodies containing PII | Proposed |
| Logging | PII leakage via request logs | Log method, path, status, requestId, duration; no bodies, emails, CV text or draft bodies; Ollama failures logged as codes only | Proposed |
| Dependency risk | Vulnerable or unknown-license package | License inspection and provenance in [docs/OPEN_SOURCE_REGISTER.md](./docs/OPEN_SOURCE_REGISTER.md); pin direct dependencies; no unaudited packages | Proposed |
| Source terms | Scraping against site rules | Manual/public-source collection only; respect robots.txt/ToS; no automated bulk scraping; attribution recorded | Proposed |
| Deployment | Public Vercel/Express instance exposing demo state | Prefer GitHub-only submission; if deployed, enforce session isolation, keep mail preview-only, no DB credentials in frontend | Approved, to implement |
| Build-time config | `VITE_*` values are public and baked into the browser bundle | Only non-secret API base URL may use `VITE_*`; SMTP, DB, `TEST_RECIPIENT_EMAIL` and tokens stay on the Express host | Approved, to implement |
| DoS | Large uploads, unbounded lists, slow AI | Upload size cap; pagination limits; Ollama timeout + deterministic fallback; send rate limit | Proposed |

## Data handling rules

- **PII minimization:** keep facts actually used for matching; drop the raw CV after extraction; do not store a copy of the uploaded file.
- **Retention:** demo data may be deleted by resetting the database; no long-term retention claim.
- **Email status honesty:** syntax and MX checks are listed as `syntax_checked` / `mx_checked`, never `verified`. See [DATA_SOURCING.md](./DATA_SOURCING.md).
- **No real outreach:** during the assignment, no send to any address other than `TEST_RECIPIENT_EMAIL`, and preview-only is the default. No founder email candidate is ever used as a recipient.
- **Session isolation:** user data is keyed by anonymous workspace (`DemoSession`); exactly one profile per workspace; profile reset is **disabled** for the submission MVP (`POST /api/profile/reset` always returns `410` and deletes nothing; no UI control — 2026-12-06 forensic safeguard, see [PROJECT_STATUS.md](./PROJECT_STATUS.md)). Public startup/founder data is read-only and shared. Original CV files are never retained (extraction batches store counts/timestamps and the sanitized filename **basename** only — filenames are treated as sensitive metadata: directory components and control characters stripped, length capped, never logged and never used as a filesystem path).
- **Dependency gate:** licenses are inspected and recorded before any package is installed or reused ([OPEN_SOURCE_POLICY.md](./OPEN_SOURCE_POLICY.md)).

## Security review checklist for each future change

1. Does the change accept untrusted input? Where is it validated (Zod)?
2. Does it touch CV text, PII, draft bodies or emails? Are they logged or persisted unnecessarily?
3. Does it fetch a URL, run a subprocess or call SMTP/Ollama? Is the destination constrained?
4. Can a caller bypass the recipient allowlist or access another profile's data?
5. Are secrets still env-only and out of the client bundle?
6. Are tests updated for the new validation/control?

Record the result of this checklist in [PROJECT_STATUS.md](./PROJECT_STATUS.md) with evidence when implementation starts.
