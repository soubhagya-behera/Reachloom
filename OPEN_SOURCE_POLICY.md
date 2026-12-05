# OPEN_SOURCE_POLICY.md — reuse, licensing and attribution

Applies to every dependency, starter and snippet used in Reachloom. See the candidate register in [docs/OPEN_SOURCE_REGISTER.md](./docs/OPEN_SOURCE_REGISTER.md).

## Rules

1. Prefer small, focused dependencies with a clear, inspected license.
2. **Mandatory gate (approved 2026-12-05):** inspect the repository's `LICENSE` file (or package metadata plus the license file) **before** installing or vendoring. Record what was inspected and when. Do not claim a license is verified without that inspection. No package may be installed until its entry in [docs/OPEN_SOURCE_REGISTER.md](./docs/OPEN_SOURCE_REGISTER.md) records an inspected license.
3. Keep a `NOTICE` file at the repository root listing third-party components, versions, licenses and project URLs. Create it when dependencies are first added; keep it updated in the same change.
4. Permissive licenses (MIT, Apache-2.0, BSD, ISC) are acceptable with attribution and license text preserved as required.
5. Copyleft licenses require explicit approval and a review of distribution obligations before adoption. Default: reject for this project.
6. Do not vendor large copied source trees. Import packages by version; record the pinned version in the lockfile.
7. Do not copy code, UI, branding, datasets, screenshots or assets from mpped.com/Mapped or any other proprietary tool. The reference is a workflow description only ([REQ-01/REQ-31](./docs/REQUIREMENTS_TRACEABILITY.md)).
8. Do not copy substantial text or images from source sites; store short attributable snippets plus links ([DATA_SOURCING.md](./DATA_SOURCING.md)).
9. Do not include the assignment PDF, personal resumes, `.env` files or credentials in the repository.
10. AI-generated code and text must be reviewed by the human author; the work must be the user's own ([REQ-34](./docs/REQUIREMENTS_TRACEABILITY.md)).
11. No paid AI API keys and no mandatory keys of any kind ([REQ-11](./docs/REQUIREMENTS_TRACEABILITY.md#assignment-requirements)). Use env-only configuration for optional local services.
12. If a license cannot be determined, mark it UNVERIFIED and do not adopt it for the submission path.

## Dependency provenance record (to maintain during implementation)

For each adopted dependency record: name, version, official repository, license file inspected, date inspected, purpose, and where it is used. Store this in `NOTICE` and update [docs/OPEN_SOURCE_REGISTER.md](./docs/OPEN_SOURCE_REGISTER.md) status from "needs verification" to "approved" only after inspection.

## Current verification status

No third-party license had been inspected at the end of Phase 0. All library entries in the register were therefore "needs verification" and no packages had been installed. Phase 1 performs the inspection **before** installation; the register and `NOTICE` are updated with the observed license identifiers and dates. Approved stack additions: PDF.js/unpdf-compatible extraction, Vitest, Supertest, Playwright — each still requires license verification.

## Restrictions summary

- No proprietary implementation copying.
- No scraping against site rules.
- No unverified-license dependency in the submission.
- No secrets, resumes or assignment PDF in source control.
