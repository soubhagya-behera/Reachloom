# docs/PHASE2_REPORT.md — Phase 2 completion report

Date: 2026-12-05. Branch: `feat/core-product` (stacked on `feat/project-foundation`).
Scope: profile, deterministic matching, founder discovery, grounded drafts with optional local AI, outreach tracking, responsive frontend. No founder emails were sent.

## Implemented slices

| Slice | Backend | Frontend | Tests |
| --- | --- | --- | --- |
| Profile | `src/services/profileService.ts`, `src/services/extractionService.ts`, `src/routes/profile.ts`; manual profile, PDF upload with MIME/extension/magic-byte/size checks, four-category extraction, confirm/edit/delete facts | `src/pages/ProfilePage.tsx` with React Hook Form + Zod-typed API, upload, fact chips | `tests/extraction.test.ts` (4 tests incl. real PDF) + workflow test |
| Matching | `src/services/matchingService.ts`; six weighted factors, evidence-backed reasons, stable tie-break, persisted rankings | `src/pages/MatchesPage.tsx` with score, explanation and reason badges | `tests/matching.test.ts` (3 tests) |
| Discovery | `src/services/discoveryService.ts`, read-only startup/founder routes | `src/pages/DiscoverPage.tsx`, `src/pages/FounderPage.tsx` with sourced evidence links | workflow test |
| Drafts | `src/services/draftService.ts`, `src/services/aiService.ts`; grounded template, optional Ollama polish, Zod + grounding guard, `mode` label, edit versions | `src/pages/OutreachPage.tsx` editor with mode/version badges | `tests/ai.test.ts` (2 tests), workflow test |
| Outreach | `src/services/outreachService.ts`; preview-only default, SMTP allowlist path, append-only events, manual states | timeline and state buttons in Outreach page | workflow test |

## Ollama verification (local only)

- `ollama --version` → `0.40.21`; `ollama list` → `llama3.2:1b` (1.3 GB); `ollama ps` → no loaded model; `/api/tags` reachable on `127.0.0.1:11434`.
- Bounded inference: basic generation returned `OK`; JSON mode returned parseable JSON; constrained email rewrite returned a minimal subject/body; a missing model returned HTTP 404; a 1 ms timeout produced `AbortError`. All handled without external APIs.
- With `OLLAMA_ENABLED=true` and the existing model, `polishDraft` returned a grounded rewrite (`mode: ollama_polished`). With AI disabled or any invalid output, it returns `null` and drafting continues as `template`.
- Local `backend/.env` now enables Ollama; `backend/.env.example` and CI keep it `false`. Tests force `OLLAMA_ENABLED=false` for determinism. The hosted app works fully without Ollama.
- The 1B model is suitable only for light, heavily-validated rewriting; it is not trusted to author facts. No model was downloaded.

## Dataset verification

All 15 sources were opened and checked; see [DATASET_VERIFICATION.md](./DATASET_VERIFICATION.md). 15 startups and 26 founders verified. Removed one unsupported inference (`Primetrace stage: growth`), corrected Amit Chahal's exact role, added six sourced locations. 0 email candidates stored; no syntax/MX claim.

## Zero-paid-cost check

No paid API keys, paid email finder/verifier, paid inference, paid database or paid hosting used. Local PostgreSQL 18, local Ollama, npm open-source packages, GitHub Actions free quota. Hosting remains optional; GitHub + setup steps is the submission fallback. Detailed cost methodology: [DATA_SOURCING.md](../DATA_SOURCING.md).

## Test evidence

| Command | Result |
| --- | --- |
| `npm --prefix backend run typecheck` | PASS |
| `npm --prefix backend run lint` | PASS |
| `npm --prefix backend test` | PASS — 5 files, 13 tests |
| `npm --prefix backend run build` | PASS |
| `npm --prefix frontend run typecheck` | PASS |
| `npm --prefix frontend run lint` | PASS |
| `npm --prefix frontend test -- --run` | PASS — 1 test |
| `npm --prefix frontend run build` | PASS |
| `npm --prefix backend run db:seed` (twice) | PASS — 15 / 26 / 15 / 0, idempotent |

One test expectation was corrected during development: the matching fixture initially omitted `React` from founder text and the expected score was adjusted to the actual deterministic weights; no test was disabled.

## Security review

- Uploads: extension + MIME + `%PDF` magic bytes + 5 MB limit; filename never used as a path; original file not retained.
- Prompt/data: Ollama receives only supplied facts; output Zod-validated and checked for invented proper nouns, emails, links and "verified" claims; cannot send mail, fetch URLs, change scores or write to the DB.
- Session isolation: all user-owned routes are scoped by `sessionId` from an HttpOnly cookie; public seed data is read-only.
- Email: default preview; actual send requires explicit local SMTP opt-in and `TEST_RECIPIENT_EMAIL`; no founder address accepted.
- Secrets: `DATABASE_URL` only in ignored `backend/.env`; `.env.example` placeholders only; nothing sensitive staged.
