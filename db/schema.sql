-- Master schema — the cumulative result of applying every file in
-- db/migrations/ in order. Do not edit tables here directly; add a new
-- migration instead and mirror it into this file.

CREATE TABLE categories (
  id SERIAL PRIMARY KEY,
  clover_id TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  color TEXT
);

CREATE TABLE products (
  id SERIAL PRIMARY KEY,
  clover_id TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  sku TEXT,
  category_id INTEGER REFERENCES categories(id),
  price NUMERIC(10, 2),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX products_category_id_idx ON products(category_id);

-- Append-only: one row per product per sync run, never updated.
CREATE TABLE stock_snapshots (
  id BIGSERIAL PRIMARY KEY,
  product_id INTEGER NOT NULL REFERENCES products(id),
  quantity INTEGER NOT NULL,
  synced_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX stock_snapshots_product_id_synced_at_idx ON stock_snapshots(product_id, synced_at DESC);

CREATE TABLE sync_logs (
  id SERIAL PRIMARY KEY,
  started_at TIMESTAMPTZ NOT NULL,
  finished_at TIMESTAMPTZ,
  status TEXT NOT NULL,
  items_processed INTEGER,
  error TEXT
);

CREATE TABLE forecasts (
  id SERIAL PRIMARY KEY,
  product_id INTEGER NOT NULL REFERENCES products(id),
  forecast_date TIMESTAMPTZ NOT NULL,
  predicted_qty INTEGER NOT NULL,
  confidence NUMERIC(4, 3),
  model_version TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX forecasts_product_id_forecast_date_idx ON forecasts(product_id, forecast_date DESC);

CREATE TABLE alerts (
  id SERIAL PRIMARY KEY,
  product_id INTEGER NOT NULL REFERENCES products(id),
  alert_type TEXT NOT NULL,
  severity TEXT NOT NULL,
  message TEXT NOT NULL,
  is_resolved BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX alerts_product_id_is_resolved_idx ON alerts(product_id, is_resolved);
