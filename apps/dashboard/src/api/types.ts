export interface Envelope<T> {
  data: T
  meta: Record<string, unknown>
  error: { message: string } | null
}

export interface Product {
  id: number
  cloverId: string
  sku: string
  name: string
  producer: string
  categoryId: number
  categoryName: string
  price: number
  quantity: number
  reorderThreshold: number
}

export interface StockPoint {
  quantity: number
  syncedAt: string
}

export interface ProductHistory {
  product: Product
  history: StockPoint[]
}

export type StockoutRisk = 'low' | 'medium' | 'high'

export interface Forecast {
  id: number
  productId: number
  sku: string
  productName: string
  categoryName: string
  forecastDate: string
  predictedQty: number
  confidence: number
  stockoutRisk: StockoutRisk
  daysUntilStockout: number | null
  modelVersion: string
}

export type AlertSeverity = 'medium' | 'high' | 'critical'

export interface Alert {
  id: number
  productId: number
  sku: string
  productName: string
  alertType: string
  severity: AlertSeverity
  message: string
  isResolved: boolean
  createdAt: string
}

export interface Category {
  id: number
  name: string
  color: string
  productCount: number
  totalUnits: number
  lowStockCount: number
}
