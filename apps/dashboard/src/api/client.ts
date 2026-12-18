import type { Alert, Category, Envelope, Forecast, Product, ProductHistory } from './types'

async function request<T>(path: string): Promise<T> {
  const res = await fetch(`/api${path}`)
  const body: Envelope<T> = await res.json()
  if (!res.ok || body.error) {
    throw new Error(body.error?.message ?? `No se pudo completar la solicitud a ${path}`)
  }
  return body.data
}

export const api = {
  getInventory: (category?: string) => request<Product[]>(category ? `/inventory?category=${encodeURIComponent(category)}` : '/inventory'),
  getProductHistory: (sku: string) => request<ProductHistory>(`/inventory/${encodeURIComponent(sku)}/history`),
  getForecasts: () => request<Forecast[]>('/forecasts'),
  getAlerts: () => request<Alert[]>('/alerts'),
  getCategories: () => request<Category[]>('/categories'),
}
