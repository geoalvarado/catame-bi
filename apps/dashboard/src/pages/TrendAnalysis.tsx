import { useState } from 'react'
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { api } from '../api/client'
import { useApi } from '../hooks/useApi'
import { LoadingState, ErrorState } from '../components/AsyncState'
import { chrome } from '../theme'

export function TrendAnalysis() {
  const { data: products } = useApi(() => api.getInventory(), [])
  const [sku, setSku] = useState<string>('')
  const activeSku = sku || products?.[0]?.sku || ''
  const { data: history, loading, error } = useApi(
    () => (activeSku ? api.getProductHistory(activeSku) : Promise.resolve(null)),
    [activeSku],
  )

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-[#0b0b0b]">Análisis de Tendencias</h2>
        <p className="text-sm text-[#52514e]">Movimiento histórico del inventario (instantáneas semanales).</p>
      </div>

      <div className="flex items-center gap-2">
        <label htmlFor="sku-select" className="text-sm text-[#52514e]">
          Producto
        </label>
        <select
          id="sku-select"
          value={activeSku}
          onChange={(e) => setSku(e.target.value)}
          className="rounded-md border border-[#e1e0d9] bg-[#fcfcfb] px-2 py-1.5 text-sm text-[#0b0b0b]"
        >
          {products?.map((p) => (
            <option key={p.sku} value={p.sku}>
              {p.sku} — {p.name}
            </option>
          ))}
        </select>
      </div>

      {loading && <LoadingState />}
      {error && <ErrorState message={error} />}

      {history && (
        <div className="rounded-lg border border-[#e1e0d9] bg-[#fcfcfb] p-4">
          <h3 className="mb-4 text-sm font-medium text-[#0b0b0b]">
            Stock disponible — {history.product.name} <span className="text-[#898781]">({history.product.sku})</span>
          </h3>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={history.history} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
              <CartesianGrid stroke={chrome.gridline} vertical={false} />
              <XAxis
                dataKey="syncedAt"
                tickFormatter={(v: string) => new Date(v).toLocaleDateString('es-PR', { month: 'short', day: 'numeric' })}
                stroke={chrome.baseline}
                tick={{ fill: chrome.inkMuted, fontSize: 12 }}
              />
              <YAxis stroke={chrome.baseline} tick={{ fill: chrome.inkMuted, fontSize: 12 }} width={40} />
              <Tooltip
                contentStyle={{ background: chrome.surface, border: `1px solid ${chrome.gridline}`, fontSize: 12 }}
                labelFormatter={(v) => (v ? new Date(v as string).toLocaleDateString('es-PR') : '')}
                formatter={(value) => [`${value} unidades`, 'Stock']}
              />
              <Line type="monotone" dataKey="quantity" stroke="#2a78d6" strokeWidth={2} dot={{ r: 3 }} activeDot={{ r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}
