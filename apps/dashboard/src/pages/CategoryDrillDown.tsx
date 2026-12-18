import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { api } from '../api/client'
import { useApi } from '../hooks/useApi'
import { LoadingState, ErrorState } from '../components/AsyncState'
import { chrome } from '../theme'

export function CategoryDrillDown() {
  const { data: categories, loading, error } = useApi(() => api.getCategories(), [])

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-[#0b0b0b]">Detalle por Categoría</h2>
        <p className="text-sm text-[#52514e]">Conservas, ibéricos, quesos, vinos y aceites de un vistazo.</p>
      </div>

      {loading && <LoadingState />}
      {error && <ErrorState message={error} />}

      {categories && (
        <>
          <div className="rounded-lg border border-[#e1e0d9] bg-[#fcfcfb] p-4">
            <h3 className="mb-4 text-sm font-medium text-[#0b0b0b]">Unidades totales disponibles por categoría</h3>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={categories} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid stroke={chrome.gridline} vertical={false} />
                <XAxis dataKey="name" stroke={chrome.baseline} tick={{ fill: chrome.inkMuted, fontSize: 12 }} />
                <YAxis stroke={chrome.baseline} tick={{ fill: chrome.inkMuted, fontSize: 12 }} width={40} />
                <Tooltip
                  contentStyle={{ background: chrome.surface, border: `1px solid ${chrome.gridline}`, fontSize: 12 }}
                  formatter={(value) => [`${value} unidades`, 'Unidades totales']}
                />
                <Bar dataKey="totalUnits" radius={[4, 4, 0, 0]}>
                  {categories.map((c) => (
                    <Cell key={c.id} fill={c.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((c) => (
              <div key={c.id} className="rounded-lg border border-[#e1e0d9] bg-[#fcfcfb] p-4">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: c.color }} aria-hidden />
                  <h3 className="text-sm font-medium text-[#0b0b0b]">{c.name}</h3>
                </div>
                <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
                  <div>
                    <dt className="text-xs text-[#898781]">SKUs</dt>
                    <dd className="text-sm font-medium tabular-nums text-[#0b0b0b]">{c.productCount}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#898781]">Unidades</dt>
                    <dd className="text-sm font-medium tabular-nums text-[#0b0b0b]">{c.totalUnits}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#898781]">Stock bajo</dt>
                    <dd className="text-sm font-medium tabular-nums text-[#d03b3b]">{c.lowStockCount}</dd>
                  </div>
                </dl>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
