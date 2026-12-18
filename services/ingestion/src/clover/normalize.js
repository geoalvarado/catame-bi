export function normalizeCategories(items) {
  const seen = new Map()
  for (const item of items) {
    for (const category of item.categories?.elements ?? []) {
      if (!seen.has(category.id)) {
        seen.set(category.id, { cloverId: category.id, name: category.name })
      }
    }
  }
  return [...seen.values()]
}

export function normalizeProducts(items) {
  return items.map((item) => ({
    cloverId: item.id,
    name: item.name,
    sku: item.sku ?? item.code ?? null,
    categoryCloverId: item.categories?.elements?.[0]?.id ?? null,
    price: typeof item.price === 'number' ? item.price / 100 : null,
  }))
}

export function normalizeStockSnapshots(inventoryItems) {
  return inventoryItems.map((entry) => ({
    productCloverId: entry.item?.id ?? entry.id,
    quantity: entry.quantity ?? entry.stockCount ?? 0,
  }))
}
