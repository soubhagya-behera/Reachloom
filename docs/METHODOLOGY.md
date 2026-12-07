# Reachloom — Methodology

How I built an explainable founder-discovery and cold-email drafting workspace for Indian startups, and the trade-offs behind each decision.

Reachloom starts from a simple idea: a founder is worth contacting only if I can explain, with evidence, why they are relevant to the person writing. The application therefore does three things well and refuses to do several others. It turns a user's background into reviewed profile facts, ranks a small set of sourced founders against those facts with a deterministic score, and drafts a short outreach email that only uses confirmed facts and public sources. It does not guess email addresses, verify mailboxes, or send anything to a real founder.

The most important design choice in the project is that separation. Relevance is arithmetic I can explain line by line. Language is where a model may help — optionally, locally, and only to reword a draft that already exists. Everything below follows from that.

| Dataset at a glance | Count |
|---|---:|
| Indian startups | 15 |
| Founders | 26 |
| Evidence sources | 16 |
| Stored email candidates | 2, both source-confirmed |

---

## Approach

The brief asked for a cold-emailing tool of my own, using Mapped (mpped.com) as a workflow reference. I read the five-page brief, inspected Mapped's public homepage and FAQ, and adapted its five-step flow — add background, find people, view profile, review and send, track outreach — to Indian startups. I did not copy Mapped's code, data, or design; I mapped the workflow onto a product I built independently.

I built Reachloom as a thin vertical slice rather than breadth-first scaffolding: a typed REST API, a PostgreSQL database with a curated real dataset, and a React frontend. A thin slice meant every layer — schema, seed data, matching, drafting, UI — had to work against real records early, which exposed problems sooner than building each layer in isolation would have.

### The flow I built

1. **Add a background.** Upload a CV as a PDF, or enter education, experience, skills, and interests manually.
2. **Review the facts.** Extraction proposes structured facts (education, experience, projects, skills, certifications, interests, open-source contributions) that the user confirms, edits, or deletes. Nothing is used until it is confirmed.
3. **Discover startups.** Browse the curated directory of Indian startups and founders.
4. **Rank founders.** A deterministic score ranks founders against the confirmed facts, with a reason for every point.
5. **Inspect the evidence.** Open a founder profile and follow each claim back to its public source.
6. **Generate a draft.** A short email is assembled only from confirmed facts and sourced text, then edited by hand.
7. **Preview and track.** Test delivery is preview-only by default; outreach states (contacted, replied, follow-up) are recorded manually on a timeline.

The root route (`/`) is a landing page. Choosing **Enter Reachloom** opens the overview dashboard (`/app`), which summarises profile completeness, top matches, drafts awaiting attention, and recent activity. Every number on that dashboard is derived from real profile, match, draft, or activity data — or it shows an honest empty state. I did not want a dashboard that looks busy while saying nothing.

### Four decisions I made early

Working under deadline pressure forced a few explicit trade-offs:

- **A small curated dataset instead of a large unreliable one.** The brief values a working approach on a real sample over a big database. Fifteen startups I can defend source-by-source teach me more than ten thousand rows I cannot.
- **Deterministic matching instead of embeddings.** I need every recommendation to carry its reasons. A fixed-weight score over confirmed facts gives me that; an embedding model would give me a number and a shrug.
- **Anonymous workspaces instead of accounts.** Each browser gets an HttpOnly session cookie and owns exactly one profile. That keeps the assignment focused on the discovery workflow instead of password flows, while still isolating one user's data from another's.
- **Local, optional AI instead of a required API.** Drafting must work with no model, no network calls to a paid provider, and no API keys. Ollama is a local enhancement, never a dependency.

I could not run a signed-in Mapped walkthrough (its signup requires US residency and age 18+), so my reference is limited to its public pages. I did not try to bypass that restriction; the limitation is noted again under "Limitations and trade-offs."

### A sample profile, clearly labelled

To help an evaluator try the flow without typing a CV, the app offers a sample profile. It only prefills the manual-entry form, is labelled as demonstration data, and saves nothing until the user explicitly confirms and saves it. I was careful here because a hidden prefill that silently becomes "your" data would undermine the confirmed-facts principle the whole product rests on.

### Three bugs that changed the code

Three incidents during the build are worth recording because each one changed the implementation, not just the documentation:

- **A blank page in a real browser.** The walkthrough found the app rendered blank because a router wrapper was missing at the entry point. The component test could not catch it because the test supplied its own router. The lesson stuck: smoke tests must exercise the real entry point, not a harness that quietly fixes the app for it.
- **Outreach events leaking across sessions.** My own security review found that timeline events for a shared founder could surface in another anonymous workspace. Events are now scoped to the session's own drafts, with regression tests covering the cross-workspace case.
- **PDF extraction dropping real CV facts.** Early extraction joined PDF page text into single lines and silently lost education and experience facts from multi-line CVs. Preserving pdfjs end-of-line boundaries fixed it: on my own CV, extraction went from 0 education and 0 experience facts to 1 and 7 (with 14 skills, and 0 interests because my CV has no interests section).

---

## Data sourcing

I sourced the dataset by hand from public pages — official websites first, then press and funding listings and public profiles — respecting each site's terms. I used no automated bulk scraping. Manual sourcing is slow, and that slowness is the point: every record had to survive a human reading the source, not a scraper's guess.

Each startup and founder record stores its source URL, title, capture date, and a short snippet. That provenance is what lets the UI link every claim back to evidence, and what lets me re-audit the dataset later. A claim without a source does not enter the seed.

### How I chose the startups

- Early-stage Indian teams, so the sample reflects the brief's audience rather than mature companies.
- Sectors across fintech AI, consumer AI, developer tools, and career tech, so matching has something to discriminate between.
- Founders who are publicly visible — named, with a role I could verify on a public page.

I deliberately kept the sample small and reviewable (15 startups, 26 founders). A larger dataset would need a review pipeline I did not have time to build responsibly; a small one I could verify completely.

### Verifying every record

Before the seed was final, I opened every cited URL and checked the page content itself — a URL alone was not treated as proof. The full source-by-source audit is in [DATASET_VERIFICATION.md](./DATASET_VERIFICATION.md). The outcome:

- **Startups:** 15 of 15 verified against their source pages.
- **Founders:** 26 of 26 — every named role matched the cited page.
- **One unsupported claim removed:** a startup stage value I had inferred from user numbers rather than a source statement.
- **Fields left empty rather than embellished:** stage is populated for only 2 of 15 startups, founder background for 0 of 26, and detailed experience for 10 of 26. Where a source says nothing, the record says nothing.

A final read-only audit re-verified the live dataset: all 15 startups carry a source and a website, and all 26 founders carry a source whose snippet names them.

---

## Email-finding method

Finding founder email addresses is where a tool like this can most easily become dishonest, so I set a strict rule: **an address is stored only when a public source actually prints it**, with that source attached (`source_confirmed`). Guesses are not stored at any confidence level, and nothing is ever labelled "verified."

I found it useful to name the evidence tiers explicitly, because they are often confused:

| Tier | What it actually proves |
|---|---|
| `pattern_inferred` | Nothing about the mailbox. It is a guess from a domain naming convention (for example, `firstname@company.com`). |
| `syntax_checked` | Format only — the string looks like an email address. |
| `mx_checked` | The domain accepts mail in general. It says nothing about this specific mailbox. |
| `source_confirmed` | A public source publishes the address with attribution. Still not proof of deliverability. |

### What weak checks cannot prove

- **Syntax checking** proves format, nothing more.
- **An MX lookup** proves a domain receives mail, not that a person's mailbox exists.
- **SMTP probing** I did not run against founders at all. It is unreliable (catch-all domains and greylisting produce misleading answers) and can be abusive at the receiving end.
- **A test send to my own address** proves my mail path works. It proves nothing about a founder's mailbox.

### What I actually found

In this sample, exactly one company publishes its founders' addresses: Qubera's official site lists both founders' addresses, so those two are stored as `source_confirmed` with that source — 2 candidates in total. They are source-backed only; neither mailbox existence nor deliverability was tested, and no email was sent to them.

For the other 24 founders, no source I used publishes an address, so none is stored or guessed. I consider that the honest result, not a gap to fill: a smaller dataset with two defensible addresses is worth more than a larger one padded with inventions.

### What research at scale would cost

The brief asks for a cost per 1,000 founders. The honest formula is operator research time, plus any verification units, plus test messages, plus infrastructure. As a clearly labelled **planning estimate — not a measured result**:

- At an assumed 6–10 minutes of public-source research per founder, 1,000 founders take roughly **100–167 researcher hours**.
- At an illustrative ₹250/hour labour assumption, that is about **₹25,000–₹41,667**.
- Paid-provider cost is **₹0** for this public-source-only workflow; infrastructure and hardware are excluded.
- Actual effort depends heavily on how much public information each founder has.

I did not time the sample sourcing and bought no verification provider, so I am not claiming a measured per-1,000 figure — only this scenario, with its assumptions visible.

---

## Matching and personalisation

Ranking is deterministic and explainable. This was a deliberate rejection of the easier-looking option: letting a language model or an embedding model produce a relevance score. A model score might correlate with something, but I could not show a user *why* a founder was recommended, and "trust the model" is a weak foundation for outreach. Fixed weights over confirmed facts are auditable, testable, and stable — the same profile always produces the same ranking.

Only confirmed profile facts are ranked on. The score is capped at 1, ties break by score, then founder name, then founder ID, and founders with no sourced overlap (score 0) are not presented as recommendations at all.

| Factor | Weight | Signal |
|---|---:|---|
| Shared skill | 0.30 | A profile skill appears in sourced founder or startup text |
| Sector interest | 0.25 | A profile interest token matches the startup's sector or description |
| Shared experience | 0.15 | A non-generic experience token overlaps founder text |
| Education overlap | 0.10 | A recognised institution token (IIT, BITS, and similar) appears in founder text |
| Location | 0.10 | Profile and startup locations share a token |
| Stage fit | 0.10 | An early-stage interest token matches a sourced startup stage |

Every reason attached to a score carries its label, its weight, and its evidence source, linked in the UI. A user can disagree with a recommendation and still see exactly what produced it.

### Two honesty rules

Generic words must never create a match. Stopwords and role vocabulary ("engineer," "team," "founder") cannot fire the shared-experience factor, and education overlap requires a real institution token. Without these guardrails, almost any two people in tech would "match" on vocabulary alone.

Shared-skill matching is phrase-based against skills that actually appear in sourced text. Two seed-driven tests pin this down: "venture capital" fires for a Qubera co-founder because his sourced bio says it, and "BFSI" fires for a RevRag co-founder because his sourced experience says it. If nothing genuinely overlaps, the score is 0 and the founder simply does not appear.

### From a match to a draft

Personalisation here is grounding, not improvisation:

1. The draft template is filled only with the user's confirmed facts and sourced founder/startup text.
2. Its opening overlap sentence is built from the founder's actual match reasons. With no reasons, the draft makes no overlap claim at all.
3. Each claim in the draft maps to an evidence ID — or to the user's own confirmed facts.
4. An optional local model may reword the result (see "Tools and AI used"), but a validator rejects any output containing invented names, email addresses, links, or ungrounded claims, and the app falls back to the template.
5. Regenerating a draft returns the stored draft rather than overwriting one the user has edited.
6. The user reviews and edits every draft before anything else happens. No draft is ever sent to a founder during the assignment.

---

## Tools and AI used

I used an AI coding assistant for implementation and review throughout the build. I want to be plain about that rather than vague: it helped write and refactor code, draft documentation, and review my own security-sensitive paths (which is how the cross-session event leak was found). The decisions in this document — deterministic matching, the email-evidence tiers, preview-only delivery — are mine, and the assistant's role was to help execute and challenge them, not to make them silently.

Beyond that, the tooling choices were conservative:

- **Local model (optional):** Ollama running `llama3.2:1b`, local-only, used solely to reword draft text. The app works fully without it — matching, CV extraction, and the template drafts are all deterministic.
- **Open-source libraries:** Express, Prisma, Zod, React, TanStack Query, React Router, Vite, Tailwind CSS, `pdfjs-dist` for PDF text extraction, Helmet, and Nodemailer. Pinned versions and licenses are recorded in [NOTICE](../NOTICE).
- **No paid AI services or API keys.** PDF extraction, matching, and drafting all run locally; there is no token spend to account for.
- **Hand-rolled UI primitives.** I did not install shadcn/ui or an animation library; the interface components in `frontend/src/components/ui.tsx` are my own small set. Fewer dependencies meant fewer surprises under deadline pressure.

Ollama is optional rather than required for three reasons: the product must demo and work on a machine without a model; local inference keeps user CV facts on the user's own hardware; and a required model would make draft quality depend on whatever a user happened to download. The deterministic template is the floor, and it is a respectable floor.

---

## Tech stack and architecture

| Layer | Choice |
|---|---|
| Frontend | React + TypeScript (strict) + Vite |
| Backend | Node.js + Express 5 + TypeScript (strict), Zod validation at every boundary |
| Database | PostgreSQL with Prisma migrations and a versioned seed |
| AI | Optional local Ollama, deterministic template fallback |
| Mail | Preview-only by default; optional SMTP test delivery to the operator's own address |

### How a request moves

1. The browser calls the Express API; there is no matching or mailing logic in the frontend.
2. Routes stay thin: they parse and validate input with Zod, then delegate to one service method.
3. Services hold the business logic — profile and extraction, matching, discovery, drafts, outreach — and talk to PostgreSQL through Prisma.
4. Optional capabilities sit at the edges: a local Ollama process may reword a draft, and SMTP may deliver a test message to the operator's own configured address. Neither is on the critical path.

```text
Browser (React + Vite)
   |
   |  REST API, HttpOnly session cookie
   v
Express routes -> services -> Prisma -> PostgreSQL
                    |
                    +-- optional: local Ollama (draft wording only)
                    +-- optional: SMTP test send (operator's address only)
```

User data is scoped to an anonymous HttpOnly session cookie, and each workspace owns at most one profile. Public startup and founder data is shared and read-only. The fuller component breakdown is in [ARCHITECTURE.md](../ARCHITECTURE.md); I kept the split between routes, services, and Prisma because it made each piece testable in isolation during the build.

---

## Costs

- **Running Reachloom locally costs ₹0 in cash.** PostgreSQL, Node, PDF parsing, and the optional local model all ran on my own hardware with open-source software.
- **For context,** Mapped's public pricing is $49.99/month for 1,000 drafts (observed on mpped.com on 2026-12-06). Reachloom's cash cost is ₹0 because inference, PDF parsing, and the database are local and open-source — the comparison is about operating model, not a claim that the products are equivalent.
- **Hosting cost for this submission is ₹0.** The tool is submitted as a GitHub repository with setup steps (see the root README), so nothing was hosted. A hosted deployment would add ordinary platform and database fees, which I did not purchase or price.
- **Cost per 1,000 founders** is the illustrative planning scenario in "Email-finding method" — roughly ₹25,000–₹41,667 of researcher labour at an assumed ₹250/hour for 100–167 hours, ₹0 paid-provider cost, infrastructure excluded. It is a scenario with stated assumptions, not a measured result.
- **No token price is claimed for local inference,** because there is none: the model runs on my machine, on my electricity, with no per-token billing.

---

## Limitations and trade-offs

I would rather state these plainly than leave a reviewer to discover them:

- **Small dataset.** 15 startups and 26 founders, with fields left empty where sources are silent. There are no verified founder mailboxes and no bulk verification.
- **Reference-product access.** Mapped's signup requires US residency and age 18+, so the signed-in walkthrough is unverified. I inspected public pages only and did not bypass the restriction, which means any Mapped behaviour behind login is outside what I can speak to.
- **Optional AI.** Without a local model, personalisation rests on the template alone and can be weaker. I accepted that so the app never *needs* a model to function.
- **Anonymous sessions, not accounts.** No multi-tenancy, no password reset, no roles. That was a scope decision for this submission, not a claim that anonymous workspaces are a production identity strategy.
- **Extraction limits.** CV parsing is section-aware heuristic text extraction with entry grouping, and there is no OCR — scanned or image-only CVs fall back to manual entry. The modelled founder `background` field is also empty for all 26 seeded founders (bios and experience carry the sourced detail), which is the seed being honest rather than the schema being incomplete.
- **Mail safety limits.** Delivery is preview-only by default, and the SMTP path was tested with a mocked transport — never actually delivered. This assignment tool is not intended for real outreach, and real-founder emailing sits outside the application by design.
- **Environment-dependent gates.** Some quality checks depend on a local PostgreSQL instance and, for the polished-draft mode, an optional local Ollama install. Both are documented setup steps rather than hidden assumptions.

---

## Beyond the product

Everything in this section is future work, not implemented functionality. I list it because the limitations above point at product questions, not just engineering ones:

- **A larger sourced dataset with a review pipeline** — freshness tracking and provenance scoring, so "curated" survives growth instead of depending on one person's memory.
- **Consent-aware replies and follow-ups**, with real verification only where permission exists. The email tiers in this document describe what I refused to do at small scale; consent is how that refusal scales.
- **Retrieval over a larger corpus**, but only behind an evaluation harness. I would want to measure whether retrieval-grounded drafts beat the current slot-filling template before adding vector search complexity.
- **Multi-tenant accounts, role-based access, audit logs, and queue-based sending** with strict abuse controls — the unglamorous infrastructure a real outreach product needs before it needs more features.

My current view of the product direction is founder-first job discovery for candidates, not generic mass emailing. The wedge against a generic cold-email generator is trust: sourced evidence behind every claim, an explanation for every recommendation, and a relationship timeline instead of a send queue. The overview dashboard is built on exactly those principles — every metric derives from real data or shows an honest empty state, and zero-score founders are never shown as recommendations. If I build one thing next, it is the dataset review pipeline with source-freshness tracking, before any scale-out.
