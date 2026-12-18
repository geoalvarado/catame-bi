import { api } from '../api/client'
import { useApi } from '../hooks/useApi'
import { LoadingState, ErrorState } from '../components/AsyncState'
import { SeverityBadge } from '../components/StatusBadge'

export function LowStockAlerts() {
  const { data: alerts, loading, error } = useApi(() => api.getAlerts(), [])

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-[#0b0b0b]">Alertas de Stock Bajo</h2>
        <p className="text-sm text-[#52514e]">Artículos en o por debajo de su umbral de reorden.</p>
      </div>

      {loading && <LoadingState />}
      {error && <ErrorState message={error} />}

      {alerts && alerts.length === 0 && (
        <p className="rounded-lg border border-[#e1e0d9] bg-[#fcfcfb] px-4 py-6 text-center text-sm text-[#52514e]">
          No hay alertas activas — todo está por encima de su umbral de reorden.
        </p>
      )}

      {alerts && alerts.length > 0 && (
        <ul className="space-y-2">
          {alerts.map((alert) => (
            <li
              key={alert.id}
              className="flex items-center justify-between gap-4 rounded-lg border border-[#e1e0d9] bg-[#fcfcfb] px-4 py-3"
            >
              <div>
                <p className="text-sm font-medium text-[#0b0b0b]">{alert.productName}</p>
                <p className="text-xs text-[#52514e]">{alert.message}</p>
              </div>
              <SeverityBadge severity={alert.severity} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
