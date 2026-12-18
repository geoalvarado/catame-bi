# CLAUDE.md — Catame BI

> **Catame Gourmet** is the first Spanish-style colmado (specialty grocery) in Puerto Rico.
> They sell 750+ curated products from Spain: conservas (tinned fish, canned goods), ibéricos,
> cheeses, wines, and olive oils — exclusively to B2B clients.
> This platform provides Business Intelligence on their Clover POS inventory.

---

## Project Overview

**Catame BI** is a four-part Business Intelligence platform that ingests Clover inventory data,
stores it in a local PostgreSQL database, runs predictive analytics on it, and surfaces insights
through an interactive React dashboard.

---

## System Architecture (Four Parts)

### Part 1 — Dashboard (Frontend)
**Stack:** React 18, Vite, TailwindCSS, Recharts (or Chart.js), Node.js (BFF/proxy layer)

- Single-page application served via a Node.js Express server
- Displays KPI tiles, inventory trend charts, category breakdowns, and predictive forecasts
- Fetches data from the Analytics API (Part 4) via REST
- Designed for the store owner — clean, minimal, mobile-friendly
- Directory: `apps/dashboard/`

Key views:
- **Inventory Overview** — current stock levels per SKU, category, and producer
- **Trend Analysis** — historical inventory movement (weekly/monthly)
- **Low-Stock Alerts** — items below reorder threshold
- **Forecast Panel** — predicted demand and stockout risk per item
- **Category Drill-Down** — conservas, ibéricos, cheeses, wines, oils

---

### Part 2 — Data Ingestion Service (Backend)
**Stack:** Node.js, Clover REST API, PostgreSQL (via `pg` or Prisma ORM), node-cron

- Connects to the owner's Clover account using their API token
- Pulls inventory items, stock counts, categories, and modifiers on a schedule (cron)
- Normalizes and upserts records into the local PostgreSQL database
- Handles pagination, rate-limiting, and error retries gracefully
- Directory: `services/ingestion/`

Key responsibilities:
- **Authentication** — Bearer token stored in `.env`, never committed
- **Endpoints used** — `/v3/merchants/{mId}/items`, `/v3/merchants/{mId}/inventory/items`
- **Scheduling** — configurable cron interval (default: every 6 hours)
- **Data model** — products, categories, stock_snapshots, sync_logs

---

### Part 3 — Predictive Analytics Engine
**Stack:** Python 3.11+, pandas, scikit-learn (or Prophet for time-series), FastAPI, SQLAlchemy

- Reads historical stock snapshot data from PostgreSQL
- Trains lightweight forecasting models per product category
- Exposes predictions via a FastAPI REST API consumed by the dashboard
- Models: demand forecasting, stockout risk scoring, reorder point estimation
- Directory: `services/analytics/`

Key models:
- **Demand Forecast** — Prophet or ARIMA per SKU using stock_snapshots history
- **Stockout Risk** — classification model (low/medium/high) based on velocity + current stock
- **Reorder Estimator** — days-until-stockout given current trend
- Retrains on a weekly schedule; model artifacts stored locally

---

### Part 4 — Analytics API (Data Layer)
**Stack:** Node.js Express (or FastAPI unified with Part 3), PostgreSQL views/materialized views

- Serves the dashboard with pre-aggregated inventory metrics
- Exposes REST endpoints the React frontend calls
- Bridges raw PostgreSQL data and the Python prediction outputs
- Handles authentication (API key or JWT for owner access)
- Directory: `services/api/`

Key endpoints:
- `GET /api/inventory` — current stock with category metadata
- `GET /api/inventory/:sku/history` — time-series for a specific item
- `GET /api/forecasts` — latest predictions from the analytics engine
- `GET /api/alerts` — items at or below reorder threshold
- `GET /api/categories` — category-level aggregations

---

## Repository Structure

```
catame-bi/
├── CLAUDE.md                  # ← you are here
├── README.md
├── docker-compose.yml         # PostgreSQL + all services
├── .env.example               # Required environment variables
│
├── apps/
│   └── dashboard/             # Part 1 — React + Node.js BFF
│       ├── src/
│       │   ├── components/
│       │   ├── pages/
│       │   ├── hooks/
│       │   └── api/           # API client calls
│       ├── server/            # Node.js BFF/proxy
│       └── vite.config.ts
│
├── services/
│   ├── ingestion/             # Part 2 — Clover → PostgreSQL
│   │   ├── src/
│   │   │   ├── clover/        # Clover API client
│   │   │   ├── db/            # PostgreSQL queries
│   │   │   └── scheduler.js   # cron job setup
│   │   └── package.json
│   │
│   ├── analytics/             # Part 3 — Python ML engine
│   │   ├── models/
│   │   ├── routers/
│   │   ├── main.py            # FastAPI entry point
│   │   └── requirements.txt
│   │
│   └── api/                   # Part 4 — Analytics REST API
│       ├── src/
│       │   ├── routes/
│       │   ├── db/
│       │   └── middleware/
│       └── package.json
│
└── db/
    ├── migrations/            # SQL migration files
    └── schema.sql             # Master schema
```

---

## Database Schema (PostgreSQL)

```sql
-- Core tables
products          (id, clover_id, name, sku, category_id, price, created_at, updated_at)
categories        (id, clover_id, name, color)
stock_snapshots   (id, product_id, quantity, synced_at)     -- append-only history
sync_logs         (id, started_at, finished_at, status, items_processed, error)

-- Analytics outputs (written by Python engine)
forecasts         (id, product_id, forecast_date, predicted_qty, confidence, model_version, created_at)
alerts            (id, product_id, alert_type, severity, message, is_resolved, created_at)
```

---

## Environment Variables

Create a `.env` file at the project root (never commit it):

```env
# Clover
CLOVER_API_TOKEN=your_clover_api_token
CLOVER_MERCHANT_ID=your_merchant_id
CLOVER_API_BASE=https://api.clover.com

# PostgreSQL
POSTGRES_PASSWORD=change_me
DATABASE_URL=postgresql://catame:change_me@localhost:5432/catame_bi

# Ingestion
SYNC_CRON_INTERVAL="0 */6 * * *"   # every 6 hours

# API
API_PORT=3001
API_KEY=your_internal_api_key

# Analytics Service
ANALYTICS_PORT=8000
```

---

## Development Workflow

```bash
# Start PostgreSQL (Docker)
docker-compose up -d db

# Run migrations
psql $DATABASE_URL -f db/schema.sql

# Start ingestion service (Node.js)
cd services/ingestion && npm install && npm run dev

# Start analytics engine (Python/FastAPI)
cd services/analytics && pip install -r requirements.txt && uvicorn main:app --reload

# Start analytics API (Node.js)
cd services/api && npm install && npm run dev

# Start dashboard (React + Node.js BFF)
cd apps/dashboard && npm install && npm run dev
```

---

## Key Conventions for Claude Code

- **Never commit** `.env`, API tokens, or credentials. Use `.env.example` as the template.
- **Node.js services** use ESModules (`"type": "module"` in package.json), async/await, and named exports.
- **Python** follows PEP 8; use type hints; models in `services/analytics/models/`.
- **Database** changes go through SQL migration files in `db/migrations/` — never alter schema directly.
- **API responses** follow `{ data, meta, error }` envelope structure.
- **Clover API** calls are wrapped in a single client module — never call Clover directly from routes.
- **React components** are functional, typed with TypeScript (`.tsx`), and co-located with their tests.
- **Git branches**: `feat/`, `fix/`, `chore/` prefix; PRs against `main`.
- **Ports**: Dashboard 3000, Analytics API 3001, Python Engine 8000, PostgreSQL 5432.
- **Dashboard language**: the store owner is a Spanish speaker, so all user-facing text rendered in the dashboard (`apps/dashboard/`) — labels, headings, nav items, button text, table headers, tooltips, empty/loading/error states, alerts, date/number formatting where relevant — must be in Spanish. This applies only to what's displayed in the UI. Code, comments, identifiers, commit messages, PR descriptions, and all other documentation (including this file) stay in English.
- **Security requirements**: `SECURITY.md` at the project root defines the platform's security and safety requirements (credential handling, OAuth scope, transport security, data minimization, DB access control, network isolation, rate limiting, audit logging, token rotation, dependency auditing) as testable SEC-NN assertions. Check relevant SEC-NN requirements before adding a service, endpoint, or external dependency, and before deploying.
- **Session progress**: when the user signals a session is ending (e.g. "that's it for this session, please save your progress"), append an entry to `PROGRESS.md` per the format in [Session Progress Log](#session-progress-log). Never overwrite prior entries.

---

## Session Progress Log

Progress across working sessions is tracked in `PROGRESS.md` at the project root (not this file — CLAUDE.md stays static architecture/conventions).

- **Trigger**: only when the user explicitly signals they're wrapping up (e.g. "that's it for this session, please save your progress", "let's save progress and stop here"). Don't write to `PROGRESS.md` proactively or after every task.
- **Action**: append a new dated entry to the end of `PROGRESS.md` — never rewrite or remove earlier entries.
- **Entry format**:
  ```markdown
  ## YYYY-MM-DD

  **Done:**
  - ...

  **Decisions:**
  - ...

  **Next up:**
  - ...
  ```
- Keep entries concise — a session summary, not a full diff. Link to commits/PRs instead of restating their contents.

---

## About the Store

**Cátame Gourmet** — El primer colmado español en Puerto Rico
- Founded: 2025
- Market: B2B (restaurants, hospitality, specialty retail in Puerto Rico)
- Products: 750+ curated Spanish imports — conservas (tinned fish & canned goods),
  ibéricos, cheeses, wines, and olive oils
- POS: Clover
- Website: [https://catamegourmet.com](https://www.instagram.com/catamegourmet/?hl=en)

---

*This file is the source of truth for Claude Code in this project. Update it as the architecture evolves.*
