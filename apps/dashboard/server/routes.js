import { Router } from 'express'
import { categories, products, stockSnapshots, forecasts, alerts } from './mockData.js'

// Mirrors the Part 4 Analytics API contract from CLAUDE.md:
// GET /api/inventory, /api/inventory/:sku/history, /api/forecasts, /api/alerts, /api/categories
// Every response follows the { data, meta, error } envelope.
export const router = Router()

function envelope(data, meta = {}) {
  return { data, meta, error: null }
}

router.get('/inventory', (req, res) => {
  const { category } = req.query
  const filtered = category
    ? products.filter((p) => p.categoryName.toLowerCase() === String(category).toLowerCase())
    : products
  res.json(envelope(filtered, { count: filtered.length }))
})

router.get('/inventory/:sku/history', (req, res) => {
  const product = products.find((p) => p.sku === req.params.sku)
  if (!product) {
    return res.status(404).json({ data: null, meta: {}, error: { message: `No existe un producto con el SKU ${req.params.sku}` } })
  }
  const history = stockSnapshots
    .filter((s) => s.productId === product.id)
    .map((s) => ({ quantity: s.quantity, syncedAt: s.syncedAt }))
  res.json(envelope({ product, history }))
})

router.get('/forecasts', (req, res) => {
  const enriched = forecasts.map((f) => {
    const product = products.find((p) => p.id === f.productId)
    return { ...f, sku: product?.sku, productName: product?.name, categoryName: product?.categoryName }
  })
  res.json(envelope(enriched, { count: enriched.length, modelVersion: 'mock-v0' }))
})

router.get('/alerts', (req, res) => {
  res.json(envelope(alerts, { count: alerts.length }))
})

router.get('/categories', (req, res) => {
  const withTotals = categories.map((c) => {
    const items = products.filter((p) => p.categoryId === c.id)
    return {
      ...c,
      productCount: items.length,
      totalUnits: items.reduce((sum, p) => sum + p.quantity, 0),
      lowStockCount: items.filter((p) => p.quantity <= p.reorderThreshold).length,
    }
  })
  res.json(envelope(withTotals))
})
