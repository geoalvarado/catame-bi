import { api } from '../api/client'
import { useApi } from '../hooks/useApi'
import { LoadingState, ErrorState } from '../components/AsyncState'
import { RiskBadge } from '../components/StatusBadge'

export function ForecastPanel() {
  const { data: forecasts, loading, error } = useApi(() => api.getForecasts(), [])

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-[#0b0b0b]">Panel de Pronósticos</h2>
        <p className="text-sm text-[#52514e]">Demanda prevista y riesgo de desabasto por artículo (próximos 30 días).</p>
      </div>

      {loading && <LoadingState />}
      {error && <ErrorState message={error} />}

      {forecasts && (
        <div className="overflow-x-auto rounded-lg border border-[#e1e0d9] bg-[#fcfcfb]">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#e1e0d9] text-xs uppercase tracking-wide text-[#898781]">
                <th className="px-4 py-2">SKU</th>
                <th className="px-4 py-2">Nombre</th>
                <th className="px-4 py-2">Categoría</th>
                <th className="px-4 py-2 text-right">Cant. prevista</th>
                <th className="px-4 py-2 text-right">Confianza</th>
                <th className="px-4 py-2 text-right">Días para desabasto</th>
                <th className="px-4 py-2">Riesgo</th>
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
