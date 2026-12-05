# docs/PHASE1_REPORT.md — Phase 1 completion report

Date: 2026-12-05. Branch: `feat/project-foundation`.
Scope: monorepo foundation, Prisma schema/migration, curated dataset, CI, health endpoint, verification. **No product workflow implementation** — that is Phase 2/3.

## 1. Folder structure created

```
frontend/                 React 19 + Vite 6 + TS strict SPA
  src/App.tsx             foundation shell + health display
  src/lib/api.ts          typed health fetch (VITE_API_URL)
  src/types/contracts.ts  Zod health contract
  src/App.test.tsx        component test
  vite.config.ts, tsconfig*.json, eslint.config.js, .env.example
backend/                  Express 5 + TS strict API
  src/index.ts, src/app.ts
  src/config/env.ts       Zod env validation, defaults safe
  src/db/client.ts        Prisma client + connectivity helper
  src/services/healthService.ts, src/routes/health.ts
  src/middleware/session.ts  anonymous session scaffolding (not yet wired to product routes)
  src/middleware/error.ts    centralized error shape
  tests/health.test.ts    Supertest API tests
  prisma/schema.prisma, prisma/migrations/20261205000000_init/migration.sql
  prisma/seed.ts, prisma/seed-data.json
.github/workflows/ci.yml  lint, typecheck, test, migrate, seed, build
docs/                     existing docs + this report
reference/                original PDF, untouched
```

## 2. Dependencies and licenses inspected

Inspection method: `npm view <package>@<version> license` before install; recorded in root `NOTICE` and [OPEN_SOURCE_REGISTER.md](./OPEN_SOURCE_REGISTER.md). Observed licenses: MIT, ISC, Apache-2.0, MIT-0 — all permissive.

Pinned direct versions: React 19.3.1, React DOM 19.3.1, React Router 7.18.7, TanStack Query 5.108.5, React Hook Form 7.92.0, Zod 4.6.7, Lucide 1.88.0, Vite 6.4.6, @vitejs/plugin-react 4.7.0, TypeScript 5.9.3, Tailwind 4.3.5, @tailwindcss/vite 4.3.5, Vitest 3.2.7, jsdom 26.1.0, Testing Library 16.3.3, jest-dom 6.9.1, ESLint 9.39.5, @eslint/js 9.39.5, typescript-eslint 8.74.0, Express 5.3.0, cors 2.8.6, helmet 8.3.0, cookie-parser 1.4.7, Prisma CLI/client 6.19.3, Nodemailer 10.6.3, tsx 4.23.15, Supertest 7.3.2, pdfjs-dist 6.5.438.

No Java, Python service or paid AI API was added. Playwright is not installed; the mandatory walkthrough may be recorded manually.

## 3. Dataset and provenance

Seed file: `backend/prisma/seed-data.json`. **15 real Indian startups, 26 founders, 15 distinct official source URLs**, captured 2026-12-05. Sectors: fintech AI, personal finance, identity/fraud AI, consumer AI, voice AI, AI agents, enterprise AI, career tech, career-clarity AI, education/HR tech, hiring AI, learning-to-employment.

Startups: RevRag AI, Qubera, Rivo, Primetrace, Sign3, VakMithra AI, Naari Sutra, Vaanik, The Next Door AI, LineupX, Board Infinity, Anedco, EduBild, Tallento.ai, VidyaShift.

Every startup and founder record has a source record with type `official_website`, title, URL, capture date and a short attributable snippet. No email addresses are stored (`emailCandidates: 0`); no guessed patterns; no purchased lists. Locations/stages are stored only when the cited page states them.

Seed is idempotent: two consecutive runs both produced `{"startups":15,"founders":26,"sources":15,"emailCandidates":0}`.

## 4. Tests and checks actually executed

| Check | Command | Result |
| --- | --- | --- |
| Frontend typecheck | `npm --prefix frontend run typecheck` | PASS (`tsc -b`, exit 0) |
| Frontend lint | `npm --prefix frontend run lint` | PASS (exit 0) |
| Frontend unit test | `npm --prefix frontend test -- --run` | PASS, 1/1 test |
| Frontend build | `npm --prefix frontend run build` | PASS, Vite 6.4.6, 183 modules |
| Backend typecheck | `npm --prefix backend run typecheck` | PASS (exit 0) |
| Backend lint | `npm --prefix backend run lint` | PASS (exit 0) |
| Backend API tests | `npm --prefix backend test -- --run` | PASS, 2/2 Supertest tests |
| Backend build | `npm --prefix backend run build` | PASS (`tsc`) |
| Root shared scripts | `npm run lint`, `typecheck`, `test`, `build` | All PASS (exit 0) |
| Prisma client generation | `npm --prefix backend run prisma:generate` | PASS (v6.19.3) |
| Migration generation | `npx prisma migrate diff --from-empty --to-schema-datamodel ... --script` | PASS, 10,033-byte SQL |
| Migration apply | `npx prisma migrate deploy` | PASS, `20261205000000_init` applied |
| Seed apply (twice) | `npm --prefix backend run db:seed` | PASS, idempotent counts above |
| Database connection | `psql -U postgres -h 127.0.0.1 -d reachloom -c 'select current_database()'` | PASS, `reachloom` |
| Health endpoint | `GET http://localhost:4000/api/health` against running `node dist/index.js` | PASS: `{"status":"ok","aiMode":"deterministic","mailEnabled":false,"dbConnected":true,...}` |
| Frontend independent start | Vite dev server on 127.0.0.1:5173, `fetch('/')` | PASS: HTTP 200, HTML contains "Reachloom" |
| Staged-artifact check | `git status --porcelain --untracked-files=all` filtered for PDF/`.env`/secrets/`node_modules`/`dist` | No forbidden files |

## 5. Failures encountered and fixes

1. `npm install` failed: `@eslint/js@10` peer conflict with ESLint 9. Fixed by pinning `@eslint/js@9.39.5` (license re-inspected).
2. `npm install` failed: `@testing-library/jest-dom@8` requires Vitest ≥5. Fixed by pinning jest-dom 6.9.1 (license re-inspected).
3. `jsdom@31` engine warning on Node 24.11.1. Fixed by pinning jsdom 26.1.0.
4. Backend install hit `ECONNRESET`; retried with fetch retries and succeeded.
5. Frontend test failed because `App` uses `useQuery` without a provider. Fixed by wrapping the test in `QueryClientProvider`; re-ran PASS.
6. Backend lint failed on unused Express error-handler argument. Fixed with `void _next`; re-ran PASS.
7. Migration SQL was initially written as UTF-16 by PowerShell redirection, producing "string contains embedded null". Regenerated as UTF-8 without BOM and used `prisma migrate resolve --rolled-back`; re-applied PASS.
8. Seed failed because Prisma update inputs rejected raw `sourceId`; changed to nested `source: { connect: { id } }`; re-ran PASS.
9. Docker CLI exists but daemon is not running; `docker info` failed. Not needed after local PostgreSQL was installed.
10. `winget install --id PostgreSQL.PostgreSQL.17` command timed out but did install PostgreSQL 18; local DB configured afterwards. `pg_hba.conf` was temporarily changed to trust for setup and restored to `scram-sha-256`; password authentication verified.

## 6. AI and hosting observations

- Ollama is installed at `C:\Users\Asus\AppData\Local\Programs\Ollama\ollama.exe`; `ollama list` shows one existing model `llama3.2:1b` (1.3 GB). No model was downloaded. Machine RAM ≈15.7 GB. App remains fully functional with `OLLAMA_ENABLED=false`.
- Neon PostgreSQL, Vercel and Render accounts/credentials are not configured; hosting remains a stretch path. GitHub link with setup steps is the guaranteed submission.

## 7. Unresolved / carried forward

- Public Mapped homepage/FAQ inspection notes and the authorized-walkthrough request to Proofr are still pending (REQ-03 evidence).
- Cost-per-1,000 measured minutes and the user's hourly rate are still pending; formula and measurement table are in [DATA_SOURCING.md](../DATA_SOURCING.md).
- Methodology Google Doc, hours figure and WhatsApp group join remain user actions before submission.
- PDF extraction adapter, matching, drafts, outreach endpoints and full UI are Phase 2/3, not started here.
