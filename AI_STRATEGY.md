# AI_STRATEGY.md — AI usage, grounding and fallbacks

No paid AI APIs. No mandatory API keys. Deterministic behaviour is the baseline; Ollama, if present and already available locally, adds polish only. See [ADR-005](./DECISIONS.md#adr-005--deterministic-matching-is-primary-ollama-is-optional) and the 2026-12-05 approvals in [ADR-020](./DECISIONS.md#adr-020--ollama-optional-local-only-labelled-mode). Ollama is local-only; do not download large models blindly; check existing installation and machine resources first. The product works end to end without it and always reports the actual generation mode (`template` or `ollama_polished`) in the API and UI.

## What can work entirely without AI

Everything required for a working tool:

- Manual profile entry and Zod validation.
- PDF text extraction via PDF.js/unpdf-compatible open-source library; deterministic regex/heuristic extraction limited to the four required categories: **education, past companies/experience, skills, interests**. Do not extract or persist email addresses, phone numbers or other contact details from a CV.
- Curated startup/founder seed data with evidence.
- Deterministic weighted ranking with explicit reasons.
- Template-based personalized drafts using fact slots and sourced snippets.
- Editing, test-send allowlist and outreach tracking.

AI is an enhancement, not a dependency. If `OLLAMA_ENABLED=false` or the model is unreachable, the app remains fully functional.

## 1. Resume extraction

Pipeline:

1. Validate upload (MIME, extension, size, magic bytes) per [API_CONTRACT.md](./API_CONTRACT.md#post-profileresume).
2. Extract plain text with `pdfjs-dist` in Node ([ADR-006](./DECISIONS.md#adr-006--pdf-extraction-in-node-with-an-open-source-library)), preserving line boundaries via each text item's `hasEOL` flag (joining a whole page into one line previously dropped education/experience facts — regression-tested through the full PDF→facts pipeline).
3. Candidate A (always runs): deterministic extraction — section headings, known skill tokens, degree patterns, company/title lines, date ranges. Each candidate gets a confidence in `[0,1]`, which is stored per fact. Emails, URLs and phone-number-like digit runs are stripped from retained labels before storage.
4. Candidate B (optional, local-only): Ollama structured extraction returning JSON matching a Zod schema with exactly `education[]`, `experience[]`, `skills[]`, `interests[]`; bounded to the extracted text; output discarded if validation fails. Extraction categories are never widened by the model.
5. Merge: keep proposed facts with confidence and `confirmed=false`; the user confirms, edits or deletes them in the UI before matching.
6. Discard the original file and any temp copy in `finally`.

Rules: no fact is asserted that is not present in the supplied text or manually entered; low-confidence candidates are labelled "needs confirmation"; scanned/image PDFs with no text fall back to manual entry.

## 2. Matching and ranking

Deterministic scorer `deterministic-v1`, score in `[0,1]`:

| Factor | Max weight | Signal |
| --- | --- | --- |
| `shared_skill` | 0.30 | Overlap between profile skills and startup/founder sourced tags |
| `sector_interest` | 0.25 | User interest matches startup sector |
| `shared_experience` | 0.15 | Profile experience domain overlaps founder/startup domain |
| `education_overlap` | 0.10 | Shared institution or field, only if sourced |
| `location` | 0.10 | Same city, only if both are sourced |
| `stage_fit` | 0.10 | User preference for early-stage matches sourced startup stage |

- Score = weighted sum of present factors, clamped to `[0,1]`; no hidden model score.
- Every factor produces a `MatchReason` with label, weight, evidence ID and evidence title/URL ([DATA_MODEL.md](./DATA_MODEL.md#matchreason)).
- Tie-break by score desc, then founder name asc, then founder id, so ordering is stable and testable.
- Ranking uses **confirmed** facts only; founders scoring 0 are excluded from recommendations (they remain in the Discover directory).
- Token hygiene (P0 sprint): text is normalized (lowercase, punctuation→space, light singularization) for comparison while display labels keep original capitalization. Stopwords and generic role words (`engineer`, `team`, `founding`, …) never fire shared-experience; education overlap requires a recognized institution token (IIT/IIM/BITS/…); shared-skill uses phrase matching against a signal vocabulary (technical skills plus domain skills actually present in sourced founder text, e.g. `venture capital`, `bfsi`, `product management` with a `product manager` alias) — regression-tested against the real seed (`backend/tests/matching-seed.test.ts`). No overlap is fabricated to produce a score.
- Ollama never touches matching: it cannot add or remove factors, change weights, scores or order. (Match explanations are templated.)

## 3. Prompt design (optional path)

System constraints for every Ollama call:

- Role: "You rewrite wording using only the supplied facts. Do not invent facts, emails, numbers or claims."
- Input: JSON with `profileFacts`, `founderSourcedBio`, `reasons`, `evidenceSnippets`, all length-capped.
- Output: strict JSON validated by Zod; unknown keys rejected; retry once, then fall back to template.
- No tool/function that can send email, fetch URLs or write to the database.
- Timeout and max tokens configured by env; failure never blocks a response.
- Prompts and raw model output are not logged with PII; log a failure code only.

## 4. Draft generation and grounding

1. Build a slot map from confirmed profile facts and the founder's sourced profile/evidence snippets.
2. Template fallback produces a short subject and body with greeting, one sourced observation, an overlap sentence built from the founder's actual match reasons — omitted entirely (replaced by an honest "learn more" line) when no genuine overlap exists — a clear ask, and sign-off. Sourced experience is preferred over meta bios ("Listed as…" is never repeated back).
3. Each claim in `grounding[]` references an evidence ID or a confirmed user fact (`evidenceId: null` marks the user's own profile claims). If a slot is missing, omit the sentence rather than inventing a fill-in. Regenerating a draft for a founder who already has one returns the stored draft unchanged — user edits are never silently overwritten.
4. Optional Ollama polish rewrites the template within the same slots and is validated against the grounding map; invented claims cause rejection and fallback.
5. Store the draft as `mode: template|ollama_polished`; the UI always gives the user an editor before any send.

## 5. Local inference configuration (all optional)

| Env variable | Purpose | Default |
| --- | --- | --- |
| `OLLAMA_ENABLED` | Enable optional calls | `false` |
| `OLLAMA_BASE_URL` | Local endpoint only (never a hosted model) | `http://127.0.0.1:11434` |
| `OLLAMA_MODEL` | Small general model name | unset until verified locally |
| `OLLAMA_TIMEOUT_MS` | Fail-fast timeout | `4000` |

Verified locally on 2026-12-05: Ollama 0.40.21, existing model `llama3.2:1b` (1.3 GB), localhost API reachable, bounded generation/JSON/rewrite tests passed, missing model and timeout fall back to template. No model was downloaded. Both modes were exercised (`template` and `ollama_polished`); see [docs/PHASE2_REPORT.md](./docs/PHASE2_REPORT.md). Examples and CI keep `OLLAMA_ENABLED=false`; the hosted app never needs Ollama.

## 6. RAG and vector search decision

**DEFERRED** ([ADR-011](./DECISIONS.md#adr-011--no-pgvector--advanced-rag-in-deadline-scope)). With 12–15 curated records, exact keyword/tag matching over structured fields is more explainable, cheaper and easier to test. Revisit only after the core flow is complete and only if a measurable ranking-quality gap remains. No embeddings or pgvector in the deadline scope.

## 7. Verification and honesty

- Match reasons must be reproducible from stored weights and facts; tests assert exact ordering on fixtures.
- Drafts must not contain invented emails, employers or claims; tests check grounding IDs.
- Email evidence tiers and cost methodology: [DATA_SOURCING.md](./DATA_SOURCING.md).
- Requirement mapping: [docs/REQUIREMENTS_TRACEABILITY.md](./docs/REQUIREMENTS_TRACEABILITY.md).
