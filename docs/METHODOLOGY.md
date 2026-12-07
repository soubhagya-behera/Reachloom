# Reachloom — Methodology

## Approach

The brief asks for a cold-emailing tool of my own, with Mapped as a workflow reference. I read the five-page brief, inspected Mapped's public homepage and FAQ, and mapped its five-step flow (add background, find people, profile view, review/send, track outreach) onto a product for Indian startups.

I built Reachloom as a thin vertical slice: a typed REST API, a PostgreSQL database with a curated real dataset, and a React app whose root is an overview dashboard. The flow is: open the dashboard (profile completeness, top matches, drafts awaiting attention, recent activity, and a guided journey whose ticks come from real data) → upload a CV or add a profile → extract structured profile sections (education, experience, projects, skills, certifications, interests, open-source contributions) as reviewable proposals → rank founders with an explainable score → read a source-backed founder profile → generate a grounded draft → edit it → preview/test-send → record outreach state and see the timeline. A sample profile exists only to help evaluators try the flow: it prefills the form as clearly labelled demonstration data and saves nothing until explicitly confirmed.

Trade-offs under deadline pressure: a small curated dataset instead of a large unreliable one, deterministic matching instead of embeddings, anonymous demo sessions instead of accounts, and local-only optional AI. The signed-in Mapped walkthrough was not possible; see "Limitations and trade-offs".

Two incidents shaped the build and are worth naming because they changed the code, not just the docs. First, the browser walkthrough found the SPA rendered blank in a real browser (a missing router wrapper that the component test could not catch because it supplied its own router) — fixed, with the lesson that smoke tests must exercise the real entry point. Second, my own security review found outreach events leaking across anonymous sessions for a shared founder; events are now scoped to the session's own drafts, with regression tests. A late audit also caught that my PDF extraction silently dropped education/experience facts from real multi-line CVs (page text joined into single lines); preserving pdfjs end-of-line boundaries fixed it — on my own CV the extraction went from 0 education / 0 experience to 1 / 7 (skills 14, interests 0, since the CV has no interests line).

## Data sourcing

I sourced 15 real Indian startups and 26 founders by hand from public pages (official websites, press/funding listings, public profiles), respecting each site's terms. No automated bulk scraping was used. Each startup and founder record stores a source URL, title, capture date and a short snippet, so every claim can be traced.

Selection criteria: early-stage Indian teams across fintech AI, consumer AI, developer tools and career tech, with publicly visible founders. I chose a small, reviewable sample deliberately: the brief says a working approach on a real sample matters more than a big database.

Final seed output: **15 startups, 26 founders, 16 sources, 2 source-backed email candidates**. Unsupported claims were removed during a source-by-source audit (see [DATASET_VERIFICATION.md](./DATASET_VERIFICATION.md)). A final read-only audit re-verified the live dataset: all 15 startups carry a source and website, all 26 founders carry a source whose snippet names them, stage is populated only where sourced (2 of 15), founder background is populated for 0 of 26 and detailed experience for 10 of 26 — missing fields stay empty rather than being embellished.

## Email-finding method

I only store an address when a public source actually prints it, with provenance (`source_confirmed`). The evidence tiers used are: `pattern_inferred` (a guess from a domain convention — proves nothing about mailbox existence), `syntax_checked` (format only), `mx_checked` (the domain accepts mail in general, not this mailbox), and `source_confirmed` (published on a public source with attribution — still not proof of deliverability). I do not fabricate or pattern-guess addresses, store any in the first three tiers, or label anything "verified".

What weak checks can and cannot prove: syntax checking only proves the format; MX lookup only proves the domain accepts mail in general; SMTP probing is unreliable (catch-all domains, greylisting) and can be abusive, so I did not run it against founders. A test send to my own address proves my mail path works, not that a founder's mailbox exists.

In this sample, exactly one company publishes founder addresses: Qubera's official site lists `abhay@qubera.club` and `siddharth@qubera.club` for its two founders, so those two are stored as `source_confirmed` with that source. For the other 24 founders, no source used publishes an address, so none is stored or guessed — the honest result, not a target. Stored does not mean verified: neither mailbox existence nor deliverability was tested, and no email was sent.

Cost per 1,000 founders: the formula is operator minutes × hourly rate + verification units + test messages + infrastructure. As a clearly labelled **planning estimate (not a measured result)**: at an assumed 6–10 minutes of public-source research per founder, 1,000 founders take roughly 100–167 researcher hours; at an illustrative ₹250/hour labour assumption that is about ₹25,000–₹41,667, with ₹0 paid-provider cost for this free public-source-only workflow and infrastructure/hardware excluded. Actual effort depends on how much public information each founder has. I did not time the sample sourcing and bought no provider, so no measured per-1,000 number is claimed.

## Matching and personalisation

Ranking is deterministic and explainable. Each factor has a fixed weight: shared skill 0.30, sector interest 0.25, shared experience 0.15, education overlap 0.10, location 0.10, stage fit 0.10. The score is capped at 1, ties break by score then founder name, and every reason carries a label, weight and evidence source (linked in the UI). Only confirmed profile facts are ranked on, and founders with no sourced overlap (score 0) are not presented as recommendations at all.

Two honesty rules matter here. Generic words never create a match: stopwords and role words like "engineer" or "team" cannot fire shared-experience, and education overlap requires a real institution token (IIT, BITS, …). Shared-skill matching is phrase-based against skills actually present in sourced founder text — for example "venture capital" appears in a Qubera co-founder's sourced bio and "BFSI" in a RevRag co-founder's sourced experience, and seed-driven tests assert both fire. If nothing genuinely overlaps, the score is 0 and the list says so by omission.

Personalisation is grounding, not improvisation. The draft is assembled from slots filled only with confirmed profile facts and sourced founder/startup text; its opening overlap sentence is built from the founder's actual match reasons, and with no reasons it makes no overlap claim at all. Each claim maps to an evidence ID (or to the user's own confirmed facts). An optional local model may only reword the draft; a validator rejects output containing new names, emails, links or ungrounded claims, and the app falls back to the template. Regenerating never overwrites a draft the user has edited.

The user reviews and edits every draft. No draft is ever sent to a founder during the assignment.

## Tools and AI used

- AI coding assistant: used for implementation and review.
- Local model: `llama3.2:1b` via Ollama, optional and local-only; it only rewords draft text. The app works fully without it — matching, CV extraction, and the template drafts are deterministic.
- Open-source libraries: Express, Prisma, Zod, React, TanStack Query, Vite, Tailwind, `pdfjs-dist`, Helmet, Nodemailer. Versions and licenses are recorded in the repository's `NOTICE` file.
- PDF text extraction runs locally; no paid API keys and no paid AI services are used. UI primitives are hand-rolled; no shadcn/ui or animation library is installed.

## Tech stack and architecture

- Frontend: React + TypeScript (strict) + Vite.
- Backend: Node.js + Express 5 + TypeScript (strict), Zod validation at every boundary.
- Database: PostgreSQL + Prisma migrations and a versioned seed.
- AI: optional local Ollama with a deterministic fallback.
- Mail: preview-only by default; optional SMTP to the configured owner address.

Request flow: browser → Express routes → services → Prisma → PostgreSQL. Controllers stay thin, business logic lives in services, and user data is scoped to an anonymous `HttpOnly` session cookie. Public startup/founder data is read-only.

## Costs

- Local run: zero cash cost (local Postgres, local Node, local model on my own hardware).
- For context, Mapped's public pricing is $49.99/month for 1,000 drafts (observed on mpped.com, 2026-12-06); Reachloom's cash cost is ₹0 because inference, PDF parsing and the database are all local/open-source.
- No hosting was used for this submission: the tool is submitted as a GitHub repository with setup steps, so hosting cost is ₹0. A hosted deployment would add ordinary platform/database fees, which I did not purchase or price.
- Cost per 1,000 founders: see "Email-finding method" — an explicitly illustrative planning scenario (≈₹25,000–₹41,667 labour at an assumed ₹250/hour for 100–167 hours; ₹0 paid provider; infrastructure excluded), not a measured result.

No token price is claimed for local inference.

## Limitations and trade-offs

- Small curated dataset (15 startups / 26 founders); no verified founder mailboxes and no bulk verification.
- Mapped's signup requires US residency and age 18+, so the signed-in walkthrough is unverified; I inspected public pages only and did not bypass the restriction.
- Optional AI means personalisation can be weaker without a model.
- Anonymous sessions, no accounts, no multi-tenancy, no OCR, no vector search.
- Mail is preview-only by default; the SMTP path is tested with a mocked transport, never actually delivered, and the assignment tool is not intended for real outreach.
- Founder `background` is modelled and shown when sourced, but the current seed populates it for 0 of 26 founders (bios/experience carry the sourced detail); extraction is section-aware heuristic parsing with entry grouping and no OCR, so scanned/image-only CVs fall back to manual entry.
- Some quality gates depend on the environment (local Postgres, optional Ollama).

## Beyond the product (brownie points)

These are ideas, not implemented:

- A larger sourced dataset with a review pipeline, freshness tracking and provenance scoring.
- Consent-aware replies and follow-ups; real verification only with permission.
- Retrieval over a larger corpus with an evaluation harness before adding vectors.
- Multi-tenant accounts, role-based access, audit logs and queue-based sending with strict abuse controls.
- Product direction: founder-first job discovery for candidates, not generic mass emailing. The wedge vs. a generic cold-email generator is trust: sourced evidence behind every claim, an explanation for every recommendation, and a relationship timeline instead of a send queue. The overview dashboard (profile completeness, top matches, drafts awaiting review, recent activity) is now built on exactly those principles — every metric derives from real profile/match/draft/activity data or shows an honest empty state, and zero-score founders are never shown as recommendations. The next build step is a dataset review pipeline with source-freshness tracking before any scale-out.
