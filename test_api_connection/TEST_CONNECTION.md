# TEST_CONNECTION.md — Clover API Connection Test

Tracks results of `test_api_connection/test-clover-connection.mjs`, a lightweight script that
verifies the `CLOVER_API_TOKEN` / `CLOVER_MERCHANT_ID` / `CLOVER_API_BASE` values in `.env` can
reach the real Clover API. It makes one request (`GET /v3/merchants/{mId}/items?limit=1`) and
does not touch PostgreSQL or write any data — see `services/ingestion/` for the full sync.

**Upcoming:** meeting with the store owner Saturday, 2026-09-19, to resolve the auth failure below.

---

## How to run

```
node --env-file=.env test_api_connection/test-clover-connection.mjs
```

Run from the project root. Requires `.env` to already have real (non-placeholder) values for
`CLOVER_API_TOKEN`, `CLOVER_MERCHANT_ID`, and `CLOVER_API_BASE`.

---

## Latest Result — 2026-09-15

**Status: ❌ FAILED — 401 Unauthorized**

```
$ node --env-file=.env test_api_connection/test-clover-connection.mjs
Clover connection failed: Clover API /items failed: 401 {"message":"401 Unauthorized"}
```

**What this tells us:**
- Connectivity itself is fine — the request reached Clover's API and got a structured response back, not a network/DNS/timeout error.
- The merchant ID (`<CLOVER_MERCHANT_ID>`) was accepted as a validly-shaped ID — Clover didn't return a 404 or a "merchant not found" style error.
- The **token specifically** is being rejected. This is almost always one of: an invalid/expired/revoked token, a token generated in the wrong environment (sandbox vs. production), the wrong *kind* of credential, or a copy/paste error.

---

## Questions to Bring to the Store Owner (Saturday, 2026-09-19)

Go through these in order — most likely cause first:

1. **Sandbox vs. production** — Was this token generated in a Clover **sandbox/developer** account, or the merchant's live production account? If sandbox, `CLOVER_API_BASE` in `.env` needs to point at Clover's sandbox host instead of `https://api.clover.com` (currently set to production).
2. **Credential type** — Clover has more than one way to get a credential:
   - A merchant-generated **API Token** (found under **Setup → API Tokens** in the Clover merchant dashboard) — this is what `CLOVER_API_TOKEN` expects.
   - An OAuth app's client ID/secret or access token from an authorization-code flow — **not** interchangeable with an API Token.
   Confirm which kind was provided.
3. **Token ↔ merchant match** — Confirm the token was generated *for* merchant ID `<CLOVER_MERCHANT_ID>` specifically, not a different Clover location/account the owner may also have access to.
4. **Token still active** — Ask the owner to check in the Clover dashboard whether the token shows as active, or whether it's been revoked/regenerated since it was shared.
5. **Copy/paste integrity** — Rule out a trailing space, line break, or truncated character introduced when the token was typed into Slack/email/text and then pasted into `.env`. Worth having the owner regenerate and re-share it fresh if this can't be easily verified.

**Once resolved:** update `CLOVER_API_TOKEN` (and `CLOVER_API_BASE` if it was a sandbox/production mismatch) in `.env`, then re-run the script above. A pass looks like:

```
Connected to Clover successfully.
Merchant ID: <CLOVER_MERCHANT_ID>
Sample item: <some product name> (<clover item id>)
```

After that passes, the next step is running the real ingestion sync (`services/ingestion`, `npm run sync`) to pull the full catalog into PostgreSQL.

---

*Append new dated result entries above this line when the script is re-run; keep prior results for reference rather than overwriting them.*
