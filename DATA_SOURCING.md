# DATA_SOURCING.md — startup discovery, founder evidence and email methodology

Counts below are the verified sample (15 startups / 26 founders / 16 sources / 2 source-confirmed email candidates, seed-tested). The only unverified inputs are the time measurements in §5, explicitly labelled as such. See [REQ-09/REQ-10/REQ-21](./docs/REQUIREMENTS_TRACEABILITY.md).

## 1. Selection principle

The brief asks for a database of Indian startups "that you would want to work at" and says a working approach on a real sample matters more than a big database. Reachloom therefore uses a curated, attributable sample rather than bulk scraping.

- **Approved sample size:** 12–15 real Indian startups across multiple sectors (consumer AI, fintech, career-tech, developer tools, health/climate where sources permit). Actual count recorded in [SUBMISSION_CHECKLIST.md](./SUBMISSION_CHECKLIST.md), the seed file and the methodology doc.
- **Per startup:** 1–2 founders, at least one public evidence source, sector and location where sourced; every important factual record has source URL, title and capture date.
- **Approved selection criteria:** early-stage Indian startups with publicly visible founders and enough public information to write an honest personalized line. In 2026-12-05 approvals the user replaced the earlier 10–30 target with 12–15 companies from multiple sectors. See [ADR-017](./DECISIONS.md#adr-017--curated-1215-startup-dataset-with-provenance).

## 2. Permitted source categories

Only public, attributable sources; no automated bulk scraping and no bypassing access controls.

| Category | Examples | Use |
| --- | --- | --- |
| Official startup website | About, team, blog, careers pages | Startup description, founder name/role, sector, location |
| Public press / blog posts | Reputable coverage with named founder | Role confirmation, stage/funding context |
| Public founder profiles | Public LinkedIn/ personal site pages viewed manually | Bio and role confirmation, manually transcribed |
| Public funding/incubator listings | Accelerator directory pages, public announcements | Stage, sector, location |
| Public talks / podcasts / interviews | Public transcripts or show notes | Interest and domain signals |

For each record store: source type, title, URL, capture date, short snippet and any access caveat ([DATA_MODEL.md](./DATA_MODEL.md#evidencesource)). No source terms are assumed verified; check `robots.txt`, ToS and licensing when collecting. Do not copy substantial text or images from any source — store a short attributable snippet and a link.

## 3. Collection workflow (manual, operator-run)

1. Shortlist candidates from public source categories above; prefer sources that state founder name and role explicitly.
2. Open each page as a human would; confirm the startup is India-based and early-stage where relevant.
3. Record startup, founder, role, sector, location, evidence URL, capture date and a short snippet.
4. Mark unknown fields as null; never guess sector, stage or location.
5. Write the curated set to a versioned seed JSON file with provenance, then load via the Prisma seed script.
6. Review the seed against [SECURITY.md](./SECURITY.md): no private personal data, no invented emails, no copied assets.

This is `[REC]`: a small reviewed dataset beats an unreliable large one for this assignment.

## 4. Founder email discovery — proposed method

Tiers of evidence, stored per candidate ([DATA_MODEL.md](./DATA_MODEL.md#founderemailcandidate)):

| Tier | Meaning | What it proves |
| --- | --- | --- |
| `pattern_inferred` | Guess from domain convention, e.g. `first@domain`, `first.last@domain` | Nothing about mailbox existence |
| `syntax_checked` | RFC-like syntax passes | Format only |
| `mx_checked` | Domain has MX records | Domain accepts mail in general, not this mailbox |
| `source_confirmed` | Address published on a public source with attribution | A source claims this address; still not proof of deliverability |
| ~~`tested`~~ REMOVED | Do not store this tier | A self-test to `TEST_RECIPIENT_EMAIL` proves nothing about a founder mailbox; keeping the tier was misleading |

Hard rules (approved 2026-12-05, [ADR-018](./DECISIONS.md#adr-018--source-backed-email-evidence-only)):

- **Use source-backed addresses only.** Store an address only when a public source actually prints it, with URL, title and capture date.
- **Never fabricate or guess a founder email address.** Do not derive `first@domain` patterns into stored records. Pattern inference may be discussed in the methodology as a rejected/weak approach, not used as data.
- **Never claim mailbox verification from syntax or MX checks.** Syntax/MX are domain/format signals only; the API has no `verified` or `tested` status.
- Do not send to founders during the assignment; any actual test send goes only to `TEST_RECIPIENT_EMAIL` and defaults to preview-only ([SECURITY.md](./SECURITY.md)).
- Respect source-site rules; no mass harvesting, no credential-based access, no scraping against terms, no purchased contact lists.

### Proposed verification approach (documented, not executed on founders)

1. Prefer a public, attributable source that actually prints the address; record it as `source_confirmed` with provenance.
2. Syntax checking and domain MX lookup may be described as weak, domain-level signals, but they never upgrade a candidate to "verified" and are not applied to stored founder addresses in this assignment.
3. SMTP RCPT probing is unreliable (greylisting, catch-all domains, anti-abuse rules) and can be abusive; it was not run against founders and is documented only as a rejected option.
4. A test to `TEST_RECIPIENT_EMAIL` validates our own mail path only; it says nothing about a founder mailbox and must never use a founder address.
5. Real founder deliverability remains unverified and is stated as a limitation.

## 5. Cost methodology per 1,000 founders (measured inputs)

No provider prices are invented. The time input is **measured while sourcing the real 12–15-company sample**, not guessed; the measurement table below is filled during Phase 1 and the final values are copied into [docs/METHODOLOGY_OUTLINE.md](./docs/METHODOLOGY_OUTLINE.md) §Costs.

| Measured input | How measured | Value |
| --- | --- | --- |
| `companies_sourced` | Count of distinct real startups in the committed seed | 15 (verified by seed output) |
| `founders_sourced` | Count of distinct founder records | 26 (verified by seed output) |
| `email_candidates_sourced` | Count of source-backed founder email records | 2 (`source_confirmed`: Qubera founders Abhay Arya and Siddharth Uttam, published by Qubera itself; all other founders publish no address on the sources used, so none is stored or guessed) |
| `minutes_per_company` | Stopwatch/estimate recorded per sourcing session, summed ÷ companies_sourced | **unverified** — no timer was used |
| `minutes_per_email_search` | Same for the source-backed email search per founder | **unverified** — no timer was used |
| `your_hourly_rate` | User-supplied; if not supplied, state the assumption explicitly | user input required |
| `provider_unit_prices` | Copied from provider pricing pages on the date written, with URL | TBD / zero for public-only path |

Formula:

```
cost_per_1000 = (manual_minutes_per_founder × 1000 / 60 × your_hourly_rate)
              + (sourced_verification_units × verified_unit_price)
              + (smtp_test_messages × verified_provider_unit_price)
              + (infrastructure_units × verified_infrastructure_unit_price)
```

Where:

- `manual_minutes_per_founder` — measured while building the real 12–15-company sample (`minutes_per_company + minutes_per_email_search` divided by founders sourced); extrapolate linearly and say so.
- `sourced_verification_units` — number of records where a paid verification source would be needed; with the public-source-only path this is intended to be **zero**.
- `smtp_test_messages` — number of permitted self-tests; founder sends are excluded entirely.
- `verified_unit_price` / `verified_infrastructure_unit_price` — copied from the provider's public pricing page on the date of writing, with a link; if not checked, leave `TBD` rather than inventing a number.

Frugal baseline: public manual sourcing only, no bulk verification, no paid contact lists → cash cost intended to be near zero; the dominant real cost is operator time measured above. Local Ollama uses local compute; no per-token fee is claimed. Any hosted database or mail provider cost must be verified from pricing pages and recorded, not guessed. Report the per-1,000 number as an extrapolation from the measured sample, clearly labelled as an estimate.

#### Illustrative planning scenario (not a measured result)

To make the methodology usable for planning, the following scenario is **explicitly illustrative — an assumption-based estimate, not a measured result**:

- Public-source research with free tools only: an estimated **6–10 minutes per founder**, including company, founder and public-contact-source review.
- For 1,000 founders that is approximately **100–167 researcher hours** (1,000 × 6–10 min ÷ 60), scaling linearly from the assumed minutes per founder.
- At an illustrative labour assumption of **₹250/hour** (a planning assumption, not any user's actual wage), labour cost is approximately **₹25,000–₹41,667 per 1,000 founders**.
- Paid contact-provider/API cost for this proposed public-source-only workflow: **₹0**.
- Infrastructure, hardware and internet costs are excluded from this estimate.

Actual effort depends entirely on how much public information exists for each founder; founders with sparse public footprints take longer or yield no source-backed address (as with 24 of the 26 founders in the current sample). No paid provider verification price is claimed, because none was purchased or verified against a dated pricing page.

## 6. Submission note inputs

Before submission, record in the form and the methodology doc:

- Actual startup count actually sourced (not the target).
- Actual founder count (26) and how many have email candidates (2: Qubera's Abhay Arya and Siddharth Uttam, `source_confirmed` from Qubera's own official pages; not mailbox-verified).
- Source categories used, with a few representative URLs.
- The exact email-finding steps performed and the verification tiers observed.
- Cost-per-1,000 calculation with verified inputs or explicit `TBD` items.
- Honest limitations: small sample, uncertain deliverability, no real founder sends.
