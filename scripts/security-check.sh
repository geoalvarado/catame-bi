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