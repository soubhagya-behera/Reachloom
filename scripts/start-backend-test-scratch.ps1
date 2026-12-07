# Safe local backend test launcher — always targets the isolated scratch database.
#
# Why: backend/vitest.config.ts loads backend/.env when DATABASE_URL is not
# already set in the process environment, and backend/.env on this machine
# points at the personal `reachloom` database, whose schema intentionally
# lags the Prisma schema. Running the backend suite plain would therefore
# connect the tests to that personal database. This script mirrors
# scripts/start-backend-scratch.ps1: it copies the DATABASE_URL from
# backend/.env in memory, replaces only the database path segment with
# `reachloom_p0_scratch`, asserts the result, and exports it as the
# DATABASE_URL environment variable BEFORE vitest starts — so the inherited
# process variable wins and vitest.config.ts cannot substitute the .env
# value. .env itself is never modified or printed, and if the target path
# is not exactly /reachloom_p0_scratch the run is refused before any
# database connection is made.
#
# Run from the repository root with:  npm run test:backend:scratch
# CI and other environments are unaffected: they use the root `npm test`
# with their own DATABASE_URL / service database.
$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $PSScriptRoot
$envFile = Join-Path $root 'backend\.env'
if (-not (Test-Path -LiteralPath $envFile)) {
    throw "Refusing to run backend tests: backend/.env not found at $envFile"
}

$line = Get-Content -LiteralPath $envFile |
    Where-Object { $_ -match '^DATABASE_URL=' } |
    Select-Object -First 1
if (-not $line) {
    throw 'Refusing to run backend tests: no DATABASE_URL line in backend/.env'
}

$url = ($line -replace '^DATABASE_URL=', '').Trim().Trim('"')
$env:DATABASE_URL = $url -replace '/reachloom\?', '/reachloom_p0_scratch?'

$dbPath = ([Uri]$env:DATABASE_URL).AbsolutePath
if ($dbPath -ne '/reachloom_p0_scratch') {
    throw "Refusing to run backend tests: override database path is '$dbPath', expected '/reachloom_p0_scratch'"
}

# Equivalent to `npm --prefix backend run test` (vitest run), invoked
# directly so no nested npm shim layer sits between this launcher and the
# test process. DATABASE_URL was exported above, before this starts.
$vitest = Join-Path $root 'backend\node_modules\.bin\vitest.cmd'
if (-not (Test-Path -LiteralPath $vitest)) {
    throw "Refusing to run backend tests: vitest not found at $vitest (run npm install in backend/ first)"
}
Set-Location -LiteralPath (Join-Path $root 'backend')
& $vitest run
exit $LASTEXITCODE
