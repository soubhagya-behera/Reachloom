# docs/OPEN_SOURCE_REGISTER.md — candidate libraries and starter projects

Status: licenses for all installed packages were inspected on 2026-12-05 (see "License inspection results" below and `NOTICE`); the candidate table's per-row "Needs verification" labels are the pre-install snapshot and are superseded by that section. The standing gate remains: inspect and record each license here **before** installing or reusing any new package.
"Presumed license" is market knowledge only and is **not verified**. Status values: `Needs verification`, `Provisionally approved`, `Rejected`, `Deferred`. A package becomes fully approved only after the license file is inspected and `NOTICE` is updated per [OPEN_SOURCE_POLICY.md](../OPEN_SOURCE_POLICY.md).

Repository paths are recorded from common knowledge and must be re-checked when network access is used.

## Candidates

| Name & official repository | Intended use | License (unverified) | Why suitable | Dependencies / security concerns | Status |
| --- | --- | --- | --- | --- | --- |
| React — `github.com/facebook/react` | Frontend UI | Presumed MIT | Fixed direction; broad ecosystem | Large ecosystem; pin version; no secrets in bundle | Needs verification |
| Vite — `github.com/vitejs/vite` | Frontend build/dev server | Presumed MIT | Fast, simple static build for Vercel | Dev-server plugins can be untrusted; pin versions | Needs verification |
| TypeScript — `github.com/microsoft/TypeScript` | Strict typing both sides | Presumed Apache-2.0 | Requirement: strict mode | Build-only; watch config strictness | Needs verification |
| Tailwind CSS — `github.com/tailwindlabs/tailwindcss` | Styling | Presumed MIT | Fast coherent design tokens | PostCSS plugin chain; pin versions | Needs verification |
| shadcn/ui — `github.com/shadcn-ui/ui` | Small set of UI primitives | Presumed MIT | Copy-in components, no runtime framework lock-in | Copying components requires attribution; inspect each used component's source/licence | Needs verification |
| React Router — `github.com/remix-run/react-router` | Client routing | Presumed MIT | Fixed direction | Route config must not expose protected data | Needs verification |
| TanStack Query — `github.com/TanStack/query` | Server state | Presumed MIT | Cache, retry, loading states | Cache may retain PII in memory; no persistence by default | Needs verification |
| React Hook Form — `github.com/react-hook-form/react-hook-form` | Forms | Presumed MIT | Lightweight, integrates with Zod | Uncontrolled inputs; still validate on server | Needs verification |
| Zod — `github.com/colinhacks/zod` | Runtime validation + inferred types | Presumed MIT | Fixed direction; shared schemas | Keep schemas bounded (string lengths, array caps) | Needs verification |
| Lucide — `github.com/lucide-icons/lucide` | Icons | Presumed ISC | Clean icons, tree-shakeable | Icon packages pulled transitively; pin version | Needs verification |
| Express — `github.com/expressjs/express` | REST API | Presumed MIT | Fixed direction; thin controllers | Middleware supply chain; body-size limits; helmet-like headers to consider | Needs verification |
| Prisma — `github.com/prisma/prisma` | ORM + migrations | Presumed Apache-2.0 | Fixed direction; typed schema and migrations | Generated client size; migration review; no raw SQL strings | Needs verification |
| PostgreSQL | Database | PostgreSQL License (presumed permissive; inspect docs) | Relational constraints and indexes | Hosted credentials env-only; local demo acceptable | Needs verification |
| Nodemailer — `github.com/nodemailer/nodemailer` | Optional test send | Presumed MIT | Simple SMTP integration | Disabled by default; recipient allowlist; no founder sends | Needs verification |
| `pdfjs-dist` — `github.com/mozilla/pdf.js` | Node-side PDF text extraction (PDF.js) | Presumed Apache-2.0 | Pure JS, no Python at runtime; approved stack | Worker setup; untrusted PDF parsing; size cap; sandbox concerns | Needs verification — do not install until checked |
| unpdf — `github.com/unpdfjs/unpdf` (verify path) | Alternative PDF.js-compatible extraction | License unverified | Serverless-friendly PDF.js wrapper | Verify repo/license; fallback only | Needs verification |
| pypdf — `github.com/py-pdf/pypdf` | Local verification of PDFs only | Presumed BSD-3-Clause | Already present locally; useful for checking pages | Not a Node runtime dependency; dev-only | Needs verification |
| Ollama — `github.com/ollama/ollama` | Optional local inference | Presumed MIT | Local, no paid keys | Model weights have separate licenses; availability unverified; optional only | Needs verification |
| Vitest — `github.com/vitest-dev/vitest` | Unit/API/frontend tests | Presumed MIT | Fast, integrates with Vite tooling | Test DB isolation; no real credentials | Needs verification |
| Testing Library — `github.com/testing-library/react-testing-library` | Frontend component tests | Presumed MIT | Accessibility-oriented queries | None notable | Needs verification |
| Supertest — `github.com/ladyjs/supertest` (verify; historically `visionmedia/supertest`) | API integration tests | Presumed MIT | Simple HTTP assertions | Repository path and license must be verified | Needs verification |
| Playwright — `github.com/microsoft/playwright` | Optional tooling for the mandatory walkthrough | Presumed Apache-2.0 | Cross-browser walkthrough | Large browser downloads; manual recorded walkthrough is acceptable instead | Needs verification |

## Rejected / deferred

| Candidate | Decision | Reason |
| --- | --- | --- |
| Paid AI APIs (any key-based hosted model) | Rejected | Brief requires no API keys and open-source/free tools only |
| Next.js full-stack framework | Rejected | Would merge frontend and server; Express must remain distinct |
| Full auth starter kits / multi-tenant SaaS templates | Deferred | Not needed for the deadline; ADR-009 |
| pgvector / embedding pipeline | Deferred | ADR-011; small curated dataset makes deterministic matching sufficient |
| Mass-scraping frameworks | Rejected | Would violate source-site terms; manual sourcing only |
| Large UI kits with bundled proprietary assets | Rejected | Licensing/branding risk and deadline cost |
| Java backend | Rejected | User-approved stack is Node/Express only |
| Separate Python service | Rejected unless a demonstrated blocker | No runtime need; PDF.js handles extraction; user approval required to revisit |

## License inspection results (2026-12-05)

Inspected via `npm view <package>@<version> license` before installation. Observed: React 19.3.1 MIT, React DOM 19.3.1 MIT, React Router 7.18.7 MIT, TanStack Query 5.108.5 MIT, React Hook Form 7.92.0 MIT, Zod 4.6.7 MIT, Lucide 1.88.0 ISC, Vite 6.4.6 MIT, @vitejs/plugin-react 4.7.0 MIT, TypeScript 5.9.3 Apache-2.0, Tailwind CSS 4.3.5 MIT, @tailwindcss/vite 4.3.5 MIT, Vitest 3.2.7 MIT, jsdom 26.1.0 MIT, Testing Library 16.3.3 MIT, jest-dom 6.9.1 MIT, ESLint 9.39.5 MIT, @eslint/js 9.39.5 MIT, typescript-eslint 8.74.0 MIT, globals 17.15.0 MIT, react-hooks plugin 7.1.1 MIT, react-refresh plugin 0.5.8 MIT, Express 5.3.0 MIT, cors 2.8.6 MIT, helmet 8.3.0 MIT, cookie-parser 1.4.7 MIT, Prisma client/CLI 6.19.3 Apache-2.0, Nodemailer 10.6.3 MIT-0, multer 2.5.0 MIT, @types/multer 2.3.0 MIT, tsx 4.23.15 MIT, Supertest 7.3.2 MIT, pdfjs-dist 6.5.438 Apache-2.0, playwright-core 1.65.2 Apache-2.0 (no browser download; uses installed Edge/Chrome). All @types packages observed MIT.

All listed packages are approved for installation. Details and pinned versions: root `NOTICE`. pypdf remains a development-only tool and is not used at runtime. Playwright is not installed in Phase 1; its license remains unverified and the mandatory walkthrough can be recorded manually.

## Verification checklist (to perform before installation)

1. Open the official repository's LICENSE file and record its exact identifier and date inspected.
2. Check transitive dependency advisories where tooling allows; do not claim a clean audit without running it.
3. Pin exact versions in lockfiles; update `NOTICE`.
4. Update this table's status from "Needs verification" to "Provisionally approved"/"Approved" with the inspection evidence.
