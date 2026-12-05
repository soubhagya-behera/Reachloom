# Reachloom — Methodology (submission draft)

Paste this into a Google Doc and share it "anyone with the link". Headings are the exact nine required by the brief, in order. Items marked **TBD** require user input and are not invented.

## Approach

The brief asks for a cold-emailing tool of my own, with Mapped as a workflow reference. I read the five-page brief, inspected Mapped's public homepage and FAQ, and mapped its five-step flow (add background, find people, profile view, review/send, track outreach) onto a product for Indian startups.

I built Reachloom as a thin vertical slice: a typed REST API, a PostgreSQL database with a curated real dataset, and a five-screen React app. The flow is: upload a CV or add a profile → extract education, experience, skills and interests → rank founders with an explainable score → read a source-backed founder profile → generate a grounded draft → edit it → preview/test-send → record outreach state and see the timeline.

Trade-offs under deadline pressure: a small curated dataset instead of a large unreliable one, deterministic matching instead of embeddings, anonymous demo sessions instead of accounts, and local-only optional AI. The signed-in Mapped walkthrough was not possible; see "Limitations and trade-offs".

Evidence: end-to-end reports in `docs/evidence/`, plus `PROJECT_STATUS.md`.

## Data sourcing

I sourced 15 real Indian startups and 26 founders by hand from public pages (official websites, press/funding listings, public profiles), respecting each site's terms. No automated bulk scraping was used. Each startup and founder record stores a source URL, title, capture date and a short snippet, so every claim can be traced.

Selection criteria: early-stage Indian teams across fintech AI, consumer AI, developer tools and career tech, with publicly visible founders. I chose a small, reviewable sample deliberately: the brief says a working approach on a real sample matters more than a big database.

Final seed output: **15 startups, 26 founders, 16 sources, 2 source-backed email candidates**. Unsupported claims were removed during a source-by-source audit (`docs/DATASET_VERIFICATION.md`).

## Email-finding method

I only store an address when a public source actually prints it, with provenance (`source_confirmed`). I do not fabricate or pattern-guess addresses, and I do not label anything "verified".

What weak checks can and cannot prove: syntax checking only proves the format; MX lookup only proves the domain accepts mail in general; SMTP probing is unreliable (catch-all domains, greylisting) and can be abusive, so I did not run it against founders. A test send to my own address proves my mail path works, not that a founder's mailbox exists.

In this sample, exactly one company publishes founder addresses: Qubera's official site lists `abhay@qubera.club` and `siddharth@qubera.club` for its two founders, so those two are stored as `source_confirmed` with that source. For the other 24 founders, no source used publishes an address, so none is stored or guessed — the honest result, not a target. Stored does not mean verified: neither mailbox existence nor deliverability was tested, and no email was sent.

Cost per 1,000 founders: the formula is operator minutes × hourly rate + verification units + test messages + infrastructure. As a clearly labelled **planning estimate (not a measured result)**: at an assumed 6–10 minutes of public-source research per founder, 1,000 founders take roughly 100–167 researcher hours; at an illustrative ₹250/hour labour assumption that is about ₹25,000–₹41,667, with ₹0 paid-provider cost for this free public-source-only workflow and infrastructure/hardware excluded. Actual effort depends on how much public information each founder has. I did not time the sample sourcing and bought no provider, so no measured per-1,000 number is claimed.

## Matching and personalisation

Ranking is deterministic and explainable. Each factor has a fixed weight: shared skill 0.30, sector interest 0.25, shared experience 0.15, education overlap 0.10, location 0.10, stage fit 0.10. The score is capped at 1, ties break deterministically, and every reason carries a label, weight and evidence source.

Personalisation is grounding, not improvisation. The draft is assembled from slots filled only with confirmed profile facts and sourced founder/startup text. Each claim maps to an evidence ID. An optional local model may only reword the draft; a validator rejects output containing new names, emails, links or ungrounded claims, and the app falls back to the template.

The user reviews and edits every draft. No draft is ever sent to a founder during the assignment.

## Tools and AI used

- AI coding assistant: OpenCode (used for implementation and review).
- Local model: `llama3.2:1b` via Ollama, optional and local-only; the app works without it.
- Open-source libraries: Express, Prisma, Zod, React, TanStack Query, Vite, Tailwind, `pdfjs-dist`, Helmet, Nodemailer. Licenses are recorded in `NOTICE` and `docs/OPEN_SOURCE_REGISTER.md`.
- PDF text extraction runs locally; no paid API keys and no paid AI services are used.

## Tech stack and architecture

- Frontend: React + TypeScript (strict) + Vite.
- Backend: Node.js + Express 5 + TypeScript (strict), Zod validation at every boundary.
- Database: PostgreSQL + Prisma migrations and a versioned seed.
- AI: optional local Ollama with a deterministic fallback.
- Mail: preview-only by default; optional SMTP to the configured owner address.

Request flow: browser → Express routes → services → Prisma → PostgreSQL. Controllers stay thin, business logic lives in services, and user data is scoped to an anonymous `HttpOnly` session cookie. Public startup/founder data is read-only.

## Costs

- Local run: zero cash cost (local Postgres, local Node, local model on my own hardware).
- Hosted (optional): prices are **TBD** because no paid hosting was used; a GitHub-link submission is explicitly allowed.
- Cost per 1,000 founders: see "Email-finding method" — an explicitly illustrative planning scenario (≈₹25,000–₹41,667 labour at an assumed ₹250/hour for 100–167 hours; ₹0 paid provider; infrastructure excluded), not a measured result.

No token price is claimed for local inference.

## Limitations and trade-offs

- Small curated dataset (15 startups / 26 founders); no verified founder mailboxes and no bulk verification.
- Mapped's signup requires US residency and age 18+, so the signed-in walkthrough is unverified; I inspected public pages only and did not bypass the restriction.
- Optional AI means personalisation can be weaker without a model.
- Anonymous sessions, no accounts, no multi-tenancy, no OCR, no vector search.
- Mail is preview-only by default; the assignment tool is not intended for real outreach.
- Some quality gates depend on the environment (local Postgres, optional Ollama).

## Beyond the product (brownie points)

These are ideas, not implemented:

- A larger sourced dataset with a review pipeline, freshness tracking and provenance scoring.
- Consent-aware replies and follow-ups; real verification only with permission.
- Retrieval over a larger corpus with an evaluation harness before adding vectors.
- Multi-tenant accounts, role-based access, audit logs and queue-based sending with strict abuse controls.
- Product direction: founder-first job discovery for candidates, not generic mass emailing.
