# Progress Log

Session-by-session log of work on Catame BI. Appended to when a session wraps up — see
"Session Progress Log" in `CLAUDE.md` for the format and trigger. Newest entries at the bottom;
earlier entries are never rewritten.

## 2026-09-15

**Done:**
- Scaffolded Part 1 (Dashboard) at `apps/dashboard/`: React 18 + Vite + TypeScript + Tailwind v4, React Router with 5 views (Inventory Overview, Trend Analysis, Low-Stock Alerts, Forecast Panel, Category Drill-Down), Recharts charts using the dataviz-skill palette.
- Built an Express BFF (`apps/dashboard/server/`) serving `/api/inventory`, `/api/inventory/:sku/history`, `/api/forecasts`, `/api/alerts`, `/api/categories` in the `{ data, meta, error }` envelope, backed by mock data (48 products across the 5 real categories) since Part 4 doesn't exist yet.
- Verified: `tsc -b` clean, `vite build` succeeds, BFF serves the API and the built SPA (incl. client-side route fallback) correctly via curl smoke tests.
- Initialized the git repo (`main` branch) and made the initial commit (`4514bd4`) with the scaffold.
- Added root `.gitignore` and `.env.example` (mirrors the env vars documented in `CLAUDE.md`, plus `PORT=3000` for the dashboard BFF).
- Set up this progress-log convention: added a "Session Progress Log" section to `CLAUDE.md` and created this file.

**Decisions:**
- Part 4 (Analytics API) doesn't exist yet, so the dashboard's BFF serves realistic mock data matching the intended API contract rather than stub/empty endpoints — keeps the UI fully clickable now, and only `server/routes.js` needs to change once the real Analytics API exists.
- Categorical chart colors are assigned in a fixed order per the dataviz skill (Conservas/Ibéricos/Quesos/Vinos/Aceites → palette slots 1–5), not picked per-category by feel, so they stay colorblind-safe and stable if categories are reordered.
- Dev setup runs Vite (5173) and the BFF (3000) concurrently with a `/api` proxy; in production the same Express server serves both the API and the built static SPA on port 3000, matching the "single Node.js Express server" architecture in `CLAUDE.md`.

**Next up:**
- Visually verify the dashboard in a real browser (not done this session — Chrome extension wasn't connected; only verified via type-check/build/curl).
- Consider code-splitting the JS bundle (Vite flagged the ~647 kB chunk, mostly Recharts) before this grows further.
- Start Part 2 (Data Ingestion Service) so the BFF's mock data can be swapped for real Clover-sourced data via Part 4.

## 2026-09-15 (session 2)

**Done:**
- Added a Spanish-language requirement to `CLAUDE.md` (all dashboard-rendered UI text must be Spanish; code/docs/comments stay English) and translated every user-facing string in `apps/dashboard/` accordingly — nav, headings, table headers, empty/loading/error states, chart tooltips, date locale (`es-PR`), plus the mock BFF's alert/error messages that flow straight to the UI. Verified with `tsc --noEmit` and a dev-server + curl smoke test (`lang="es"`, Spanish alert text confirmed in the API response).
- Built Part 2 (Data Ingestion Service) at `services/ingestion/`: Clover client (Bearer auth, pagination, 429 retry with backoff) in `src/clover/client.js`, normalization in `src/clover/normalize.js`, idempotent upserts + append-only stock snapshots + sync-log lifecycle in `src/db/upsert.js`, orchestration in `src/sync.js`, and `node-cron` scheduling (`SYNC_CRON_INTERVAL`, `--once` flag) in `src/scheduler.js`/`src/index.js`. Bumped `node-cron` to v4 to clear a moderate `npm audit` finding (vulnerable transitive `uuid`) — audit is now clean.
- Added `db/migrations/0001_init.sql` and `db/schema.sql` (master schema) covering all 6 tables from `CLAUDE.md` (`categories`, `products`, `stock_snapshots`, `sync_logs`, `forecasts`, `alerts`).
- Added `docker-compose.yml` for local Postgres. Verified schema + full sync pipeline end-to-end (mocked Clover data, mocked HTTP server for pagination/429-retry) against a throwaway local Postgres db, dropped afterward, before Docker was available.
- Guided the user through installing Docker Desktop (Homebrew cask + manual first-run setup, since that step needs GUI/admin-password interaction). Started the real `docker-compose` Postgres container and applied `db/schema.sql` to it.
- Hit a port conflict: the user's existing Homebrew Postgres (serving unrelated projects — `catame_gourmet`, `clover_ml`, `expense_tracker`, etc.) already owns host port 5432. Made the container's host port configurable via a `DB_HOST_PORT` env var in `docker-compose.yml` (default still 5432) and used 5433 on this machine, rather than stopping the user's existing Postgres.
- Created root `.env` (gitignored, not committed) from `.env.example`, pointed at `localhost:5433`.
- User added `SECURITY.md` (requirements SEC-01 through SEC-10, testable assertions) and `scripts/security-check.sh`. Recorded `SECURITY.md` as the security source of truth in `CLAUDE.md`'s conventions.
- Ran SEC-01 (Credential Management) — **pass**. Ran SEC-02 (Least-Privilege OAuth Scope) — **partial** (endpoint restriction passes; `.env.example` is missing a scope-documentation comment; the "OAuth requests only inventory scopes" criterion isn't checkable from code since auth is a static Bearer token, not a code-negotiated OAuth flow). Ran SEC-03 (Transport Security) — **pass**. Ran SEC-04 (Data Minimization) — **pass**. Full results with commands/output recorded in new `SECURITY_RESULTS.md`.
- User asked to remove `.gitignore` "to ignore committing to GitHub" — flagged that `.gitignore` and pushing are unrelated, and removing it would make the just-populated `.env` (real Clover token) trackable/committable, conflicting with SEC-01. User agreed to leave `.gitignore` as-is.
- User added the real `CLOVER_API_TOKEN` to `.env`. `CLOVER_MERCHANT_ID` is still a placeholder — user is waiting on the store owner to provide it.

**Decisions:**
- Docker Postgres bound to host port 5433 via `DB_HOST_PORT` rather than stopping the user's pre-existing local Postgres instances, which back unrelated projects on this machine.
- Declined to remove `.gitignore` when asked — conflicts with SEC-01's "`.env` never committed" requirement; resolved by leaving it unchanged once the user understood `.gitignore` doesn't control pushing to GitHub.
- SEC-01–SEC-04 audited as static/code-review checks, no live Clover credentials needed. SEC-05 (DB roles), SEC-06 (network isolation), SEC-07 (rate-limit/retry: cron overlap lock, `CLOVER_MAX_DAILY_CALLS`, max-3-retries), and SEC-09 (401 → `auth_failure` status) are flagged as needing actual implementation, not just audits — deliberately deferred rather than rushed.

**Next up:**
- Once the store owner provides `CLOVER_MERCHANT_ID`, fill it into `.env` and run `npm run sync` (`--once`) in `services/ingestion` against the real Clover account — first live end-to-end ingestion test.
- Continue security checks in order: SEC-05 through SEC-10. Note going in: SEC-06 (Network Isolation) will likely fail as currently written, since local testing requires the DB port exposed to the host — worth a conversation on how to reconcile before "running" it.
- Add the missing scope-documentation comment to `.env.example` to close the SEC-02 gap.
- Decide whether to fix `docker-compose.yml`'s hardcoded `POSTGRES_PASSWORD` now or bundle it with SEC-05 (same file).
- After live ingestion is verified, move to Part 4 (Analytics API) to replace the dashboard's mock BFF data with real data.

## 2026-09-15 (session 3)

**Done:**
- User obtained real Clover credentials from the store owner: `CLOVER_MERCHANT_ID` (`<CLOVER_MERCHANT_ID>`, numeric — not the alphanumeric format I'd guessed from general knowledge, flagged that uncertainty at the time) and a `CLOVER_API_TOKEN`, both added to `.env`.
- Added a lightweight `ping()` method to `services/ingestion/src/clover/client.js` (single `GET /items?limit=1` request reusing the existing auth/retry/error-handling logic) so connectivity can be checked without paging the full catalog.
- Built `test_api_connection/test-clover-connection.mjs` — a standalone script (`node --env-file=.env test_api_connection/test-clover-connection.mjs`) that validates `.env` has real (non-placeholder) Clover values, then calls `ping()` and reports pass/fail. Initially written under `scripts/`, then moved to a new root-level `test_api_connection/` folder per user request (ahead of a Saturday, 2026-09-19 meeting with the store owner).
- Ran the script against the real credentials: **failed with 401 Unauthorized**. Confirmed this means connectivity/merchant-ID-shape is fine but the token itself is being rejected — network reached Clover, got a structured error back, not a timeout/DNS/malformed-request failure.
- Documented the result and a prioritized troubleshooting checklist in new `TEST_CONNECTION.md`: sandbox-vs-production `CLOVER_API_BASE` mismatch, wrong credential type (merchant API Token vs. OAuth client secret/access token), token generated for a different merchant, revoked/inactive token, and copy/paste corruption — for the user to walk through with the owner Saturday.

**Decisions:**
- Kept the connection-test script reusing the real `createCloverClient` module (via relative import) rather than duplicating fetch/auth logic, consistent with `CLAUDE.md`'s "Clover API calls wrapped in a single client module" convention.
- Did not guess at or attempt to fix the 401 itself — it requires information only the store owner has (which kind of credential, which environment, whether it's still active), so this session's job was narrowing down *what* to ask, not resolving it.

**Next up:**
- Saturday 2026-09-19: meet with the store owner, work through `TEST_CONNECTION.md`'s checklist, get a corrected token (and `CLOVER_API_BASE` if it turns out to be sandbox) into `.env`.
- Re-run `node --env-file=.env test_api_connection/test-clover-connection.mjs` after any credential change until it passes.
- Once it passes, run the real ingestion sync (`cd services/ingestion && npm run sync`) for the first live end-to-end test, then append that result to `TEST_CONNECTION.md`.
- Everything else from session 2's "Next up" still stands: SEC-05 through SEC-10, the SEC-02 `.env.example` scope-comment gap, the `docker-compose.yml` hardcoded `POSTGRES_PASSWORD`, and starting Part 4 (Analytics API) once live ingestion works.
