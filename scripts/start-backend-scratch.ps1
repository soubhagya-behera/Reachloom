# Safe local backend launcher — always targets the isolated scratch database.
#
# Why: backend/.env on this machine points at the personal `reachloom`
# database, whose schema intentionally lags the Prisma schema (local
# development must never use it). This script copies that URL in memory,
# replaces only the database path segment with `reachloom_p0_scratch`,
# asserts the result, and exports it as the DATABASE_URL environment
# variable BEFORE npm/node/tsx start — so both the zod env parse
# (backend/src/config/env.ts) and PrismaClient (backend/src/db/client.ts)
# see the scratch database. An inherited process variable takes precedence
# over the .env file, and .env itself is never modified or printed.
#
# Start from the repository root with:  npm run dev:backend
$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $PSScriptRoot
$envFile = Join-Path $root 'backend\.env'
if (-not (Test-Path -LiteralPath $envFile)) {
    throw "Refusing to start backend: backend/.env not found at $envFile"
}

$line = Get-Content -LiteralPath $envFile |
    Where-Object { $_ -match '^DATABASE_URL=' } |
    Select-Object -First 1
if (-not $line) {
    throw 'Refusing to start backend: no DATABASE_URL line in backend/.env'
}

$url = ($line -replace '^DATABASE_URL=', '').Trim().Trim('"')
$env:DATABASE_URL = $url -replace '/reachloom\?', '/reachloom_p0_scratch?'

$dbPath = ([Uri]$env:DATABASE_URL).AbsolutePath
if ($dbPath -ne '/reachloom_p0_scratch') {
    throw "Refusing to start backend: override database path is '$dbPath', expected '/reachloom_p0_scratch'"
}

# Equivalent to `npm --prefix backend run dev`, invoked directly so no
# nested npm shim layer sits between this launcher and the backend process.
$tsx = Join-Path $root 'backend\node_modules\.bin\tsx.cmd'
if (-not (Test-Path -LiteralPath $tsx)) {
    throw "Refusing to start backend: tsx not found at $tsx (run npm install in backend/ first)"
}
Set-Location -LiteralPath (Join-Path $root 'backend')
& $tsx watch src/index.ts
