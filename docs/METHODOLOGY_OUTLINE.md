# docs/METHODOLOGY_OUTLINE.md — Methodology Google Doc outline

**This is an outline, not the submitted Google Doc.** The final doc must be a separate Google Doc, open to anyone with the link ([REQ-16/REQ-20](./REQUIREMENTS_TRACEABILITY.md)). Use these headings **verbatim and in this exact order**, as required by the brief:

1. Approach
2. Data sourcing
3. Email-finding method
4. Matching and personalisation
5. Tools and AI used
6. Tech stack and architecture
7. Costs
8. Limitations and trade-offs
9. Beyond the product (brownie points)

Do not add, rename or reorder headings. Supporting material belongs under the closest heading.

## Approach

Prompt: the problem as understood, what was built, how we went from a minimal brief to a product.

- Brief in one sentence: background → ranked founders with reasons → editable email → test send → tracking.
- Interpretation of "startups in India that you would want to work at" and why that scope was chosen.
- Workflow reference only: build original code/data/branding; do not copy Mapped. Public homepage/FAQ/product pages inspected; Mapped's US-resident signup eligibility restriction is documented, was not bypassed, and an authorized walkthrough alternative was requested from Proofr.
- Decisions under time pressure; what was deliberately skipped.
- Evidence: E2E walkthrough trace, [DEVELOPMENT.md](../DEVELOPMENT.md), [DECISIONS.md](../DECISIONS.md).
- **Fill before submission with:** actual build narrative and hours spent.

## Data sourcing

Prompt: how the startup database was sourced and how the startups were chosen.

- Selection criteria and the actual number of startups/founders (record the real count).
- Public source categories used, with representative URLs and capture dates.
- Collection method (manual, terms-respecting) and exclusion rules.
- Provenance model: [DATA_SOURCING.md](../DATA_SOURCING.md) §2–3, [DATA_MODEL.md](../DATA_MODEL.md#evidencesource).
- Honest note: small curated sample over large unreliable database.

## Email-finding method

Prompt: how founder emails would be found and verified, and the cost per 1,000 founders.

- Source-backed addresses only; no fabricated/guessed patterns; syntax and MX are weak signals, never mailbox verification; no `TESTED`/`verified` tier.
- What syntax/MX do **not** prove; no "verified" label.
- Why SMTP probing is weak/abusive and was not run against founders.
- Cost formula and verified inputs from [DATA_SOURCING.md](../DATA_SOURCING.md#5-cost-methodology-per-1000-founders-measured-inputs); keep TBD items visible.
- No real founder was emailed; test send to the user's own address only.

## Matching and personalisation

Prompt: how people are matched/ranked and how each email stays true and personal.

- Deterministic weighted factors and weights from [AI_STRATEGY.md](../AI_STRATEGY.md#2-matching-and-ranking).
- Reason objects and evidence links; stable tie-breaks.
- Draft slot map, grounding IDs, omission of unsupported claims, user edit step.
- Optional Ollama wording polish cannot change scores or facts.

## Tools and AI used

Prompt: which AI tools, models and free tools were used and how.

- AI coding tools actually used (record honestly; do not guess).
- Ollama model name and availability only if verified locally; otherwise state "not used".
- Open-source libraries and why each was chosen; [docs/OPEN_SOURCE_REGISTER.md](./OPEN_SOURCE_REGISTER.md).
- Free tools: local PDF extraction, local Postgres if used, etc.

## Tech stack and architecture

Prompt: the stack, how parts fit together, why chosen.

- Frontend / backend / database / AI / mail tables from [README.md](../README.md).
- Component boundaries and request flow from [ARCHITECTURE.md](../ARCHITECTURE.md).
- API contract and data model links; keep it short, link for detail.
- Frugality rationale: no paid keys, no mandatory services.

## Costs

Prompt: what it costs to run and at scale.

- Local run cost, optional hosted costs with verified prices or TBD.
- Cost per 1,000 founders calculation from the earlier section, not a repeated guess.
- Compute for local inference stated as local hardware use, no invented token price.

## Limitations and trade-offs

Prompt: what does not work yet, what was cut, and why.

- Small dataset; uncertain email deliverability; no bulk verification.
- No OCR, no RAG/vector search, no complex auth, no multi-tenancy.
- AI optional; deterministic fallback; possible weaker personalization without a model.
- Demo-only deployment; mailer disabled by default.
- Honest statement that the assignment tool is not intended for real outreach.

## Beyond the product (brownie points)

Prompt (brownie points): how to go beyond Mapped, what to add, how to engineer for scale, how to shape direction as founder/product owner.

- Larger sourced dataset with a review pipeline and source freshness tracking.
- Consent-aware replies/follow-ups and real verification only with permission.
- Retrieval over a larger corpus with evaluation harness before adding vectors.
- Multi-tenant accounts, role-based access, audit logs, queue-based sending with strict abuse controls.
- Product direction: founder-first job discovery, not generic mass emailing.
- Mark clearly as future ideas, not implemented.
