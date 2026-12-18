import { pool } from './pool.js'

export async function upsertCategories(categories) {
  const idByCloverId = new Map()
  for (const category of categories) {
    const { rows } = await pool.query(
      `INSERT INTO categories (clover_id, name)
       VALUES ($1, $2)
       ON CONFLICT (clover_id) DO UPDATE SET name = EXCLUDED.name
       RETURNING id, clover_id`,
      [category.cloverId, category.name],
    )
    idByCloverId.set(rows[0].clover_id, rows[0].id)
  }
  return idByCloverId
}

export async function upsertProducts(products, categoryIdByCloverId) {
  const idByCloverId = new Map()
  for (const product of products) {
    const categoryId = product.categoryCloverId ? categoryIdByCloverId.get(product.categoryCloverId) ?? null : null
    const { rows } = await pool.query(
      `INSERT INTO products (clover_id, name, sku, category_id, price, updated_at)
       VALUES ($1, $2, $3, $4, $5, now())
       ON CONFLICT (clover_id) DO UPDATE
         SET name = EXCLUDED.name, sku = EXCLUDED.sku, category_id = EXCLUDED.category_id,
             price = EXCLUDED.price, updated_at = now()
       RETURNING id, clover_id`,
      [product.cloverId, product.name, product.sku, categoryId, product.price],
    )
    idByCloverId.set(rows[0].clover_id, rows[0].id)
  }
  return idByCloverId
}

export async function insertStockSnapshots(snapshots, productIdByCloverId) {
  const rows = snapshots
    .map((s) => ({ productId: productIdByCloverId.get(s.productCloverId), quantity: s.quantity }))
    .filter((s) => s.productId != null)

  if (rows.length === 0) return 0

  const values = rows.map((_, i) => `($${i * 2 + 1}, $${i * 2 + 2}, now())`).join(', ')
  const params = rows.flatMap((r) => [r.productId, r.quantity])
  await pool.query(`INSERT INTO stock_snapshots (product_id, quantity, synced_at) VALUES ${values}`, params)
  return rows.length
}

export async function createSyncLog() {
  const { rows } = await pool.query(`INSERT INTO sync_logs (started_at, status) VALUES (now(), 'running') RETURNING id`)
  return rows[0].id
}

export async function finishSyncLog(id, { status, itemsProcessed, error = null }) {
  await pool.query(`UPDATE sync_logs SET finished_at = now(), status = $2, items_processed = $3, error = $4 WHERE id = $1`, [
    id,
    status,
    itemsProcessed,
    error,
  ])
}
