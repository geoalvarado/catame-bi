import { useMemo, useState } from 'react'
import { api } from '../api/client'
import { useApi } from '../hooks/useApi'
import { KpiTile } from '../components/KpiTile'
import { LoadingState, ErrorState } from '../components/AsyncState'
import { status } from '../theme'

export function InventoryOverview() {
  const [category, setCategory] = useState<string>('')
  const { data: products, loading, error } = useApi(() => api.getInventory(category || undefined), [category])
  const { data: categories } = useApi(() => api.getCategories(), [])

  const kpis = useMemo(() => {
    if (!products) return null
    const totalUnits = products.reduce((sum, p) => sum + p.quantity, 0)
    const lowStock = products.filter((p) => p.quantity <= p.reorderThreshold).length
    return { skuCount: products.length, totalUnits, lowStock }
  }, [products])

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-[#0b0b0b]">Inventory Overview</h2>
        <p className="text-sm text-[#52514e]">Current stock levels per SKU, category, and producer.</p>
      </div>

      {kpis && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <KpiTile label="SKUs" value={String(kpis.skuCount)} />
          <KpiTile label="Total units" value={kpis.totalUnits.toLocaleString()} />
          <KpiTile
            label="Low stock"
            value={String(kpis.lowStock)}
            accent={kpis.lowStock > 0 ? status.critical : status.good}
            hint="at or below reorder threshold"
          />
        </div>
      )}

      <div className="flex items-center gap-2">
        <label htmlFor="category-filter" className="text-sm text-[#52514e]">
          Category
        </label>
        <select
          id="category-filter"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-md border border-[#e1e0d9] bg-[#fcfcfb] px-2 py-1.5 text-sm text-[#0b0b0b]"
        >
          <option value="">All categories</option>
          {categories?.map((c) => (
            <option key={c.id} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {loading && <LoadingState />}
      {error && <ErrorState message={error} />}

      {products && (
        <div className="overflow-x-auto rounded-lg border border-[#e1e0d9] bg-[#fcfcfb]">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#e1e0d9] text-xs uppercase tracking-wide text-[#898781]">
                <th className="px-4 py-2">SKU</th>
                <th className="px-4 py-2">Name</th>
                <th className="px-4 py-2">Category</th>
                <th className="px-4 py-2">Producer</th>
                <th className="px-4 py-2 text-right">Price</th>
                <th className="px-4 py-2 text-right">Qty</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id} className="border-b border-[#e1e0d9] last:border-0">
                  <td className="px-4 py-2 font-mono text-xs text-[#52514e]">{p.sku}</td>
                  <td className="px-4 py-2 text-[#0b0b0b]">{p.name}</td>
                  <td className="px-4 py-2 text-[#52514e]">{p.categoryName}</td>
                  <td className="px-4 py-2 text-[#52514e]">{p.producer}</td>
                  <td className="px-4 py-2 text-right tabular-nums text-[#52514e]">${p.price.toFixed(2)}</td>
                  <td
                    className="px-4 py-2 text-right tabular-nums font-medium"
                    style={{ color: p.quantity <= p.reorderThreshold ? status.critical : '#0b0b0b' }}
                  >
                    {p.quantity}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
