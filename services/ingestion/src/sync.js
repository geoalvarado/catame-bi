import { createCloverClient } from './clover/client.js'
import { normalizeCategories, normalizeProducts, normalizeStockSnapshots } from './clover/normalize.js'
import { createSyncLog, finishSyncLog, insertStockSnapshots, upsertCategories, upsertProducts } from './db/upsert.js'

export async function runSync() {
  const logId = await createSyncLog()
  try {
    const client = createCloverClient()
    const [items, inventoryItems] = await Promise.all([client.fetchItems(), client.fetchInventoryItems()])

    const categoryIdByCloverId = await upsertCategories(normalizeCategories(items))
    const productIdByCloverId = await upsertProducts(normalizeProducts(items), categoryIdByCloverId)
    const itemsProcessed = await insertStockSnapshots(normalizeStockSnapshots(inventoryItems), productIdByCloverId)

    await finishSyncLog(logId, { status: 'success', itemsProcessed })
    return { itemsProcessed }
  } catch (error) {
    await finishSyncLog(logId, { status: 'error', itemsProcessed: 0, error: error.message })
    throw error
  }
}
