// Mock data shaped to match the eventual Part 4 Analytics API contract.
// Swap `services/*.js` in this server for real HTTP calls once Part 4 exists.

// Colors are the fixed-order categorical slots from the dataviz palette (slots 1-5).
export const categories = [
  { id: 1, name: 'Conservas', color: '#2a78d6' },
  { id: 2, name: 'Ibéricos', color: '#eb6834' },
  { id: 3, name: 'Quesos', color: '#1baf7a' },
  { id: 4, name: 'Vinos', color: '#eda100' },
  { id: 5, name: 'Aceites', color: '#e87ba4' },
]

const producers = ['Ortiz', 'Conservas de Cambados', 'Joselito', 'Cinco Jotas', 'Manchego DO', 'Torres', 'Freixenet', 'Nuñez de Prado']

function seededRandom(seed) {
  let value = seed
  return () => {
    value = (value * 9301 + 49297) % 233280
    return value / 233280
  }
}

const rand = seededRandom(42)

export const products = Array.from({ length: 48 }).map((_, i) => {
  const category = categories[i % categories.length]
  const reorderThreshold = 10 + Math.floor(rand() * 15)
  const quantity = Math.floor(rand() * 80)
  return {
    id: i + 1,
    cloverId: `CLV-${1000 + i}`,
    sku: `CAT-${String(i + 1).padStart(4, '0')}`,
    name: `${category.name.slice(0, -1)} Producto ${i + 1}`,
    producer: producers[i % producers.length],
    categoryId: category.id,
    categoryName: category.name,
    price: Number((8 + rand() * 42).toFixed(2)),
    quantity,
    reorderThreshold,
  }
})

// Append-only stock snapshot history, ~12 weeks per product.
export const stockSnapshots = products.flatMap((product) => {
  let qty = product.quantity + Math.floor(rand() * 40)
  const now = Date.now()
  return Array.from({ length: 12 }).map((_, week) => {
    qty = Math.max(0, qty - Math.floor(rand() * 10) + Math.floor(rand() * 6))
    const syncedAt = new Date(now - (11 - week) * 7 * 24 * 60 * 60 * 1000)
    return {
      productId: product.id,
      quantity: week === 11 ? product.quantity : qty,
      syncedAt: syncedAt.toISOString(),
    }
  })
})

export const forecasts = products.map((product) => {
  const risk = product.quantity <= product.reorderThreshold ? 'high' : product.quantity <= product.reorderThreshold * 2 ? 'medium' : 'low'
  const predictedQty = Math.max(0, Math.round(product.quantity - rand() * 15))
  return {
    id: product.id,
    productId: product.id,
    forecastDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    predictedQty,
    confidence: Number((0.6 + rand() * 0.35).toFixed(2)),
    stockoutRisk: risk,
    daysUntilStockout: risk === 'high' ? Math.floor(rand() * 10) + 1 : risk === 'medium' ? Math.floor(rand() * 20) + 10 : null,
    modelVersion: 'mock-v0',
  }
})

export const alerts = products
  .filter((p) => p.quantity <= p.reorderThreshold)
  .map((product, i) => ({
    id: i + 1,
    productId: product.id,
    sku: product.sku,
    productName: product.name,
    alertType: 'low_stock',
    severity: product.quantity === 0 ? 'critical' : product.quantity <= product.reorderThreshold / 2 ? 'high' : 'medium',
    message: `${product.name} tiene ${product.quantity} unidades (umbral de reorden: ${product.reorderThreshold})`,
    isResolved: false,
    createdAt: new Date().toISOString(),
  }))
