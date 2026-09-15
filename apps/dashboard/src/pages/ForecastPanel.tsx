import { api } from '../api/client'
import { useApi } from '../hooks/useApi'
import { LoadingState, ErrorState } from '../components/AsyncState'
import { RiskBadge } from '../components/StatusBadge'

export function ForecastPanel() {
  const { data: forecasts, loading, error } = useApi(() => api.getForecasts(), [])

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-[#0b0b0b]">Forecast Panel</h2>
        <p className="text-sm text-[#52514e]">Predicted demand and stockout risk per item (next 30 days).</p>
      </div>

      {loading && <LoadingState />}
      {error && <ErrorState message={error} />}

      {forecasts && (
        <div className="overflow-x-auto rounded-lg border border-[#e1e0d9] bg-[#fcfcfb]">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#e1e0d9] text-xs uppercase tracking-wide text-[#898781]">
                <th className="px-4 py-2">SKU</th>
                <th className="px-4 py-2">Name</th>
                <th className="px-4 py-2">Category</th>
                <th className="px-4 py-2 text-right">Predicted qty</th>
                <th className="px-4 py-2 text-right">Confidence</th>
                <th className="px-4 py-2 text-right">Days to stockout</th>
                <th className="px-4 py-2">Risk</th>
              </tr>
            </thead>
            <tbody>
              {forecasts.map((f) => (
                <tr key={f.id} className="border-b border-[#e1e0d9] last:border-0">
                  <td className="px-4 py-2 font-mono text-xs text-[#52514e]">{f.sku}</td>
                  <td className="px-4 py-2 text-[#0b0b0b]">{f.productName}</td>
                  <td className="px-4 py-2 text-[#52514e]">{f.categoryName}</td>
                  <td className="px-4 py-2 text-right tabular-nums text-[#52514e]">{f.predictedQty}</td>
                  <td className="px-4 py-2 text-right tabular-nums text-[#52514e]">{Math.round(f.confidence * 100)}%</td>
                  <td className="px-4 py-2 text-right tabular-nums text-[#52514e]">{f.daysUntilStockout ?? '—'}</td>
                  <td className="px-4 py-2">
                    <RiskBadge risk={f.stockoutRisk} />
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
