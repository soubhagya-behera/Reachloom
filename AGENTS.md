# AGENTS.md — permanent instructions for coding agents

These instructions apply to OpenCode and any future agent working in this repository. They are permanent; update them deliberately, not implicitly.

## Before any change

1. Read [README.md](./README.md) and [PROJECT_STATUS.md](./PROJECT_STATUS.md) first.
2. Read the directly relevant documents: [ARCHITECTURE.md](./ARCHITECTURE.md), [API_CONTRACT.md](./API_CONTRACT.md), [DATA_MODEL.md](./DATA_MODEL.md), [SECURITY.md](./SECURITY.md), [AI_STRATEGY.md](./AI_STRATEGY.md), [UX_SPEC.md](./UX_SPEC.md), [OPEN_SOURCE_POLICY.md](./OPEN_SOURCE_POLICY.md) and [docs/REQUIREMENTS_TRACEABILITY.md](./docs/REQUIREMENTS_TRACEABILITY.md).
3. **Absolute workspace restriction:** all source code, documentation, tests and generated project files must remain inside `C:\Users\Asus\Desktop\Reachloom`. Never create external working directories, Git worktrees, clones elsewhere, or temporary source-editing folders. If a temporary file is required, create it in a gitignored directory inside the project root and delete it afterwards. Never delegate source edits to agents operating outside this root. Verify with `Get-Location` and `git rev-parse --show-toplevel`; both must resolve to this root.
4. Check whether the change is inside the current phase gate in [DEVELOPMENT.md](./DEVELOPMENT.md). Do not pull future work into the current phase.
5. If a requirement is ambiguous, record it in [docs/OPEN_QUESTIONS.md](./docs/OPEN_QUESTIONS.md) and ask. Never silently resolve an ambiguity.

## Database and system administration authorization (permanent)

OpenCode is **not authorized** to:
- Install or uninstall database servers.
- Start or stop system services.
- Change user passwords.
- Change authentication configuration (`pg_hba.conf`, `postgresql.conf` auth settings).
- Create or delete databases or database roles.
- Change operating-system configuration.

These actions require **explicit user approval every time**; never assume a previous approval carries over.

OpenCode **may**:
- Write Prisma schema files.
- Write migrations.
- Write seed scripts.
- Run approved migrations against an already authorized application database (database and credentials created/managed by the user).
- Perform read-only database verification (service status, `pg_isready`, `SELECT` inventory/counts, `prisma migrate status`) using existing configuration, without printing secrets.

The intended Reachloom runtime setup is a user-controlled local PostgreSQL, database `reachloom`, a least-privilege application role (`reachloom_app`) created by the user, and credentials stored only in the gitignored `backend/.env`. The application must not use the `postgres` superuser in normal runtime configuration once the user has created `reachloom_app`.

## Scope and sequencing

- Phase 0 is documentation only: no source code, no dependency installs, no scaffolding, no migrations, no deployments.
- After Phase 0, implement in thin vertical slices: contract → persistence/service → API → UI → test → documentation update.
- Keep changes scoped to the stated task. Do not refactor unrelated files or introduce new services.
- Preserve `reference/` exactly. Never modify, rename, delete, stage or commit the assignment PDF.
- Keep frontend and backend independently runnable. Controllers stay thin; business logic lives in services; Prisma access lives in repositories.

## Quality bar for every change

- TypeScript strict mode in both frontend and backend. Zod validation at every API boundary.
- Typed API contracts; update [API_CONTRACT.md](./API_CONTRACT.md) in the same change when routes or payloads change. Label new routes `PROPOSED` until implemented.
- Update [DATA_MODEL.md](./DATA_MODEL.md) when schema changes; use Prisma migrations, never ad-hoc SQL edits.
- Add or update tests in the same change. Run the project's test, typecheck and lint commands when they exist. If no command exists, say so explicitly rather than implying verification.
- Update [docs/REQUIREMENTS_TRACEABILITY.md](./docs/REQUIREMENTS_TRACEABILITY.md) with implementation location and test evidence.
- Update [PROJECT_STATUS.md](./PROJECT_STATUS.md) with what actually changed, evidence produced, blockers and the next exact action.
- Update [DECISIONS.md](./DECISIONS.md) when a trade-off or architecture choice changes.
- Perform a short security review of each change using [SECURITY.md](./SECURITY.md): untrusted input, PII, file/upload handling, SSRF, XSS, injection, access control, secrets, logging and email abuse.

## Evidence and honesty

- A task is **complete** only when there is evidence: file paths changed, commands run, and their observed results. "Done" without evidence is not done.
- Never claim future work is completed. Never mark a phase complete before its exit criteria are verified.
- Distinguish `[REQ]` assignment requirement, `[REC]` engineering recommendation, `[INF]` inference and `[DEFERRED]` excluded scope in specifications and status notes.
- If something cannot be verified (license, deployment, email deliverability, model output), record it as unverified. Do not invent counts, prices, credentials, verified emails or personal details.
- Do not claim an email is verified based on syntax or MX records. Use the evidence tiers in [DATA_SOURCING.md](./DATA_SOURCING.md).
- Never send email to real founders. Test delivery is only to the user's own configured address, and the mailer is disabled by default.
- Never place API keys, `.env` files, resumes or the assignment PDF in source control. Secrets come from environment variables only.
- Respect source-site terms and licenses; no scraping against a site's rules. Do not copy proprietary implementations or assets.

## Communication

- Report progress concisely: what changed, what was verified, what is blocked, what is next.
- Prefer small, reviewable changes over large speculative ones. Protect the deadline priorities in [DEVELOPMENT.md](./DEVELOPMENT.md).
