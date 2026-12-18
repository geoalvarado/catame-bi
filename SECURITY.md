# SECURITY.md — Catame BI Security Requirements

> This file defines the system safety and security requirements for the Catame BI platform.
> Each requirement is written as a testable assertion. Use this file with Claude Code to
> verify compliance before deploying any service.

---

## SEC-01: Credential Management

**Requirement:** The Clover API token and all secrets must never be hardcoded, logged, or stored outside of environment variables.

**Acceptance Criteria:**
- [ ] No API token, database password, or API key appears in any `.js`, `.ts`, `.py`, `.json`, or `.sql` source file
- [ ] A `.env.example` file exists at the project root with placeholder values (no real secrets)
- [ ] `.env` is listed in `.gitignore` and is never committed to version control
- [ ] The ingestion service reads `CLOVER_API_TOKEN` exclusively from `process.env` at runtime
- [ ] No secret value appears in any log output, error message, or HTTP response body

**Test:** Run `git grep -r "CLOVER_API_TOKEN=" --include="*.js" --include="*.ts" --include="*.py"` — result must be empty. Run `grep -r "clover" .env.example` — result must show only placeholder text.

---

## SEC-02: Least-Privilege OAuth Scope

**Requirement:** The Clover API token must be scoped to the minimum permissions required for inventory read operations only.

**Acceptance Criteria:**
- [ ] The Clover OAuth flow requests only inventory-related scopes (no payments, no customer PII, no employee data)
- [ ] The permitted scopes are documented in `.env.example` as a comment
- [ ] The ingestion service does not call any Clover endpoint outside of `/v3/merchants/{mId}/items` and `/v3/merchants/{mId}/inventory/items`

**Test:** Audit the Clover API client module (`services/ingestion/src/clover/`) — list every endpoint called. Each must map to inventory reads only.

---

## SEC-03: Transport Security (HTTPS Enforcement)

**Requirement:** All outbound HTTP calls to the Clover API must use HTTPS with full certificate validation.

**Acceptance Criteria:**
- [ ] The Clover API base URL in `.env.example` is `https://api.clover.com` (never `http://`)
- [ ] The HTTP client (e.g., `axios`, `node-fetch`) does not set `rejectUnauthorized: false` anywhere
- [ ] No HTTP-to-HTTPS redirect is followed silently — the client must start on HTTPS

**Test:** Search for `rejectUnauthorized` in all source files — result must be empty. Search for `http://api.clover.com` — result must be empty.

---

## SEC-04: Data Minimization

**Requirement:** The ingestion service must store only the fields required by the BI dashboard. No customer PII, payment data, or transaction history may be persisted.

**Acceptance Criteria:**
- [ ] The database schema (`db/schema.sql`) contains no columns for customer names, emails, payment methods, or card data
- [ ] The Clover API client strips or ignores any PII fields before writing to PostgreSQL
- [ ] The `stock_snapshots` table stores only `product_id`, `quantity`, and `synced_at`

**Test:** Review `db/schema.sql` — no table may contain columns matching: `customer`, `email`, `phone`, `card`, `payment`, `ssn`, `address`.

---

## SEC-05: PostgreSQL Access Control

**Requirement:** Each service must connect to PostgreSQL with a dedicated, least-privilege database user. No service may use the database superuser or owner role.

**Acceptance Criteria:**
- [ ] Three separate PostgreSQL roles exist: `catame_ingest` (INSERT/UPDATE/SELECT on ingestion tables), `catame_analytics` (SELECT on all tables, INSERT on forecasts/alerts), `catame_api` (SELECT only)
- [ ] No service connects using a role with `SUPERUSER`, `CREATEDB`, or `CREATEROLE` privileges
- [ ] Each service's `DATABASE_URL` in `.env` uses its corresponding role
- [ ] Role creation SQL is documented in `db/roles.sql`

**Test:** Connect to PostgreSQL and run `\du` — verify no application role has superuser privileges. Attempt an INSERT from `catame_api` — it must be rejected.

---

## SEC-06: Network Isolation

**Requirement:** The PostgreSQL database must not be publicly accessible. All inter-service communication must occur over a private network.

**Acceptance Criteria:**
- [ ] `docker-compose.yml` does not expose port `5432` to the host (`ports:` must not include `5432:5432` for the `db` service, or must bind to `127.0.0.1` only)
- [ ] The analytics engine and ingestion service connect to PostgreSQL via the internal Docker network hostname (e.g., `db`), not `localhost` or a public IP
- [ ] The Python analytics FastAPI service is not exposed on a public-facing port in production config

**Test:** From outside the Docker network, attempt `psql -h <host> -p 5432` — connection must be refused. Run `docker-compose config` and verify `5432` is not bound to `0.0.0.0`.

---

## SEC-07: Rate Limiting and Retry Safety

**Requirement:** The ingestion service must respect Clover API rate limits and implement safe retry logic to prevent token suspension or runaway API calls.

**Acceptance Criteria:**
- [ ] The Clover client checks for `429 Too Many Requests` responses and reads the `Retry-After` header before retrying
- [ ] Retries use exponential backoff with a maximum of 3 attempts
- [ ] The cron scheduler has a lock mechanism to prevent overlapping runs (if one sync is in progress, the next scheduled trigger is skipped)
- [ ] A maximum daily API call budget is configurable via `CLOVER_MAX_DAILY_CALLS` in `.env`

**Test:** Mock the Clover API to return `429` — verify the client waits the prescribed period and does not immediately retry. Simulate a long-running sync and trigger the cron again — verify it skips.

---

## SEC-08: Audit Logging

**Requirement:** Every sync run must be logged with enough detail to reconstruct what happened, without logging sensitive values.

**Acceptance Criteria:**
- [ ] Every sync writes a row to `sync_logs` containing: `started_at`, `finished_at`, `status` (success/failure), `items_processed`, and `error` (message only, no stack traces with secrets)
- [ ] Logs do not contain the Clover API token, database password, or any PII
- [ ] Failed syncs emit a structured log entry to stdout that can be captured by a log aggregator
- [ ] Manual sync triggers (if exposed via the API) log the initiating actor

**Test:** Run a successful sync and a forced-failure sync. Query `sync_logs` — verify both rows are present with correct status. Inspect stdout — confirm no secret values appear.

---

## SEC-09: Token Rotation Readiness

**Requirement:** The system must support Clover API token rotation without downtime and must fail loudly when a token is invalid.

**Acceptance Criteria:**
- [ ] Replacing `CLOVER_API_TOKEN` in `.env` and restarting the ingestion service is the only step required to rotate the token (no database changes, no code changes)
- [ ] A `401 Unauthorized` response from Clover causes the sync to abort and write a `status: 'auth_failure'` row to `sync_logs`
- [ ] An `auth_failure` log entry triggers a visible alert (console error at minimum; a notification hook in production)

**Test:** Set `CLOVER_API_TOKEN` to an invalid value and trigger a sync — verify it fails with `auth_failure` status in `sync_logs` and does not silently continue.

---

## SEC-10: Dependency Security

**Requirement:** All third-party dependencies must be pinned and regularly audited for known vulnerabilities.

**Acceptance Criteria:**
- [ ] `package-lock.json` (Node.js) and `requirements.txt` with pinned versions (Python) are committed to version control
- [ ] `npm audit` returns zero high or critical severity findings at time of commit
- [ ] `pip-audit` (or `safety check`) returns zero high or critical severity findings at time of commit
- [ ] A GitHub Actions workflow (or equivalent CI step) runs `npm audit` and `pip-audit` on every pull request

**Test:** Run `npm audit --audit-level=high` in each Node.js service directory — exit code must be `0`. Run `pip-audit` in `services/analytics/` — exit code must be `0`.

---

## Running All Security Checks

Add this script to the project root as `scripts/security-check.sh`:

```bash
#!/bin/bash
set -e

echo "=== SEC-01: Scanning for hardcoded secrets ==="
git grep -rn "CLOVER_API_TOKEN=" -- "*.js" "*.ts" "*.py" && echo "FAIL: token found in source" && exit 1 || echo "PASS"

echo "=== SEC-03: Scanning for insecure HTTP and disabled TLS ==="
grep -rn "rejectUnauthorized: false" services/ && echo "FAIL" && exit 1 || echo "PASS"
grep -rn "http://api.clover.com" services/ && echo "FAIL" && exit 1 || echo "PASS"

echo "=== SEC-04: Scanning schema for PII columns ==="
grep -iE "customer|email|phone|card|payment|ssn|address" db/schema.sql && echo "FAIL: PII column found" && exit 1 || echo "PASS"

echo "=== SEC-10: Node.js dependency audit ==="
for dir in services/ingestion services/api apps/dashboard/server; do
  echo "Auditing $dir..."
  (cd $dir && npm audit --audit-level=high)
done

echo "=== SEC-10: Python dependency audit ==="
(cd services/analytics && pip-audit)

echo ""
echo "All automated security checks passed."
```

---

*Update this file whenever a new service, endpoint, or external dependency is added to Catame BI.*
