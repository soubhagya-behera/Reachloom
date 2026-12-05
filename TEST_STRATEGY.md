# TEST_STRATEGY.md — test layers, fixtures and acceptance gates

Implemented (2026-12-06): backend Vitest suite (unit + Supertest integration), one frontend smoke test, CI with an isolated PostgreSQL service, and recorded API/browser E2E evidence. **Database safety rule:** integration tests write profiles/sessions/drafts, so they must run only against the isolated CI database (or another disposable database) — never against a personal development database. Locally, only the pure unit test files are run; the full suite's evidence is the CI run on PR #3. Commands: `npm test` (root; frontend then backend), `npm run typecheck`, `npm run lint`, `npm run build`.

## Test layers

| Layer | Tooling (PROPOSED, license-check pending) | Coverage |
| --- | --- | --- |
| Unit | Vitest | Scoring factors/weights, tie-breaks, fact normalization, PDF validation helpers, template slot filling, grounding checks, recipient allowlist, email-tier labelling |
| Service/integration | Vitest + temporary test DB | Profile create/edit, fact confirmation, ranking persistence, draft generation/edit, outreach event append and state projection, seed idempotence |
| API | Vitest + Supertest | Every PROPOSED route: Zod 400s, 401/403, pagination, error shape, upload 413/415/422, test-send refusal paths |
| Frontend | Vitest + Testing Library | Currently one app-shell smoke test; page behavior is covered by the recorded browser E2E (`docs/evidence/ui-e2e.mjs`, manual/evidence run, not CI) |
| End-to-end | **Mandatory** walkthrough on the real 12–15-company sample; Playwright is optional tooling | Full journey: add background → view matches → open profile → generate/edit draft → preview or permitted self-test → track state |
| Security | Vitest + manual review | Malicious filename/extension/MIME, oversized upload, non-PDF magic bytes, SSRF attempt via URL field, XSS payload in snippet/draft, SQL-injection-like strings, wrong recipient refusal, secrets absent from client bundle |

## Fixtures

All fixtures are synthetic or clearly public-style examples; no real founder email is used as a recipient.

- `fixtures/resume-text.txt` — synthetic resume text with education, two experiences, skills, interests.
- `fixtures/resume-valid.pdf`, `fixtures/resume-no-text.pdf`, `fixtures/mislabeled.exe.pdf`, `fixtures/oversized.pdf` — upload cases.
- `fixtures/startups.seed.json` — 3 synthetic Indian startups with 4 founders and evidence URLs using example domains, covering overlapping and non-overlapping factors.
- `fixtures/profile.json` — confirmed facts producing a known expected ranking.
- Golden files: expected score vector, expected reason factors, expected template draft with grounding IDs.
- `fixtures/xss-strings.json` — script-like strings for render and storage tests.

## Key test cases

1. Ranking is deterministic: same profile + seed → identical ordered IDs and scores across runs.
2. Every *recommended* item (score > 0) has ≥1 reason with a weight; score equals the documented weighted sum; zero-score founders are excluded from `/matches`.
3. Ollama disabled/unreachable/invalid JSON → `mode: template`, request still succeeds, no invented facts.
4. Draft with a missing slot omits the sentence; `grounding[]` IDs all exist; no overlap is claimed when match reasons are empty; regeneration returns the stored draft (`existingDraft: true`) without overwriting edits. Unit-tested via `buildDraftBody` (`tests/draft.test.ts`).
5. Upload: wrong extension, wrong MIME, wrong magic bytes, >5 MB, empty file → rejected with the documented code; no file retained. Full PDF pipeline (pdfjs hasEOL lines → facts) yields education/experience/skill facts and strips emails/phones from labels (`tests/extraction.test.ts`).
6. Test send: `SMTP_ENABLED=false` → 200 preview (`sent:false`, transport never invoked); SMTP enabled + recipient ≠ `TEST_RECIPIENT_EMAIL` → 403 before any SMTP call; allowed recipient → 200 plus `test_sent` event; transport failure → no event, draft status unchanged (mocked transport, `tests/smtp.test.ts`).
11. Seed-driven matching: shared-skill fires from real seed text (venture capital / BFSI / product-management alias), education requires an institution token, generic words (engineer/team) never fire experience/education, ties break by founder name (`tests/matching-seed.test.ts`).
12. Session isolation: another session's outreach events/notes are never exposed; recording state without an owned draft → 404 (`tests/security.test.ts`).
7. Outreach state: only allowed transitions; history append-only; latest state projected correctly.
8. API errors always use `{ error: { code, message, details, requestId } }`.
9. No response or log contains `.env` values, raw CV text or draft bodies.
10. Seed script run twice produces the same counts (upsert idempotence).

## Acceptance gates

| Gate | Requirement | Evidence needed |
| --- | --- | --- |
| G0 | Phase 0 docs complete | File list, link check, no code artifacts |
| G1 | Backend foundation ready | Health route response, migration output, seed counts |
| G2 | Core workflow works | API test output for full flow + deterministic fallback case |
| G3 | Frontend usable | Mandatory recorded walkthrough on the real sourced sample (not synthetic fixtures) |
| G4 | Security and quality | Unit/API/frontend test output, typecheck, lint, security checklist in status |
| G5 | Submission ready | Methodology doc link, DB/email note, repository link, checklist signed off, before deadline |

A phase is not complete without the gate evidence recorded in [PROJECT_STATUS.md](./PROJECT_STATUS.md).
