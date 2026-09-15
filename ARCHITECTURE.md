# Catame BI — Architecture Overview

**Last updated:** September 2026

## The Four Systems

### 1. Dashboard (Frontend)
- React 18 + Vite + TailwindCSS + Recharts
- Node.js Express BFF/proxy layer
- Directory: `apps/dashboard/`
- Port: 3000

### 2. Data Ingestion Service
- Node.js + Clover REST API + PostgreSQL (`pg` or Prisma) + node-cron
- Clover endpoints: `/v3/merchants/{mId}/items`, `/v3/merchants/{mId}/inventory/items`
- Runs on a cron schedule (default: every 6 hours)
- Directory: `services/ingestion/`

### 3. Predictive Analytics Engine
- Python 3.11+, pandas, scikit-learn / Prophet, FastAPI, SQLAlchemy
- Models: demand forecast, stockout risk scoring, reorder point estimator
- Exposes predictions via FastAPI REST
- Directory: `services/analytics/`
- Port: 8000

### 4. Analytics API (Data Layer)
- Node.js Express serving the dashboard
- Bridges raw PostgreSQL data + Python prediction outputs
- Directory: `services/api/`
- Port: 3001

## Database (PostgreSQL — port 5432)
Tables: `products`, `categories`, `stock_snapshots`, `sync_logs`, `forecasts`, `alerts`

## Store Context
Cátame Gourmet — first Spanish colmado in Puerto Rico, B2B, 750+ Spanish imports (conservas, ibéricos, cheese, wine, oils). POS: Clover. Founded 2025.

## Full Config
See `CLAUDE.md` in the project root for the complete scaffold, repo structure, env vars, and conventions.