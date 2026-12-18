import { riskColor, severityColor } from '../theme'
import type { AlertSeverity, StockoutRisk } from '../api/types'

const riskLabel: Record<StockoutRisk, string> = { low: 'Riesgo bajo', medium: 'Riesgo medio', high: 'Riesgo alto' }
const severityLabel: Record<AlertSeverity, string> = { medium: 'Media', high: 'Alta', critical: 'Crítica' }

function Badge({ color, label }: { color: string; label: string }) {
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium text-[#0b0b0b]"
      style={{ backgroundColor: `${color}22` }}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: color }} aria-hidden />
      {label}
    </span>
  )
}

export function RiskBadge({ risk }: { risk: StockoutRisk }) {
  return <Badge color={riskColor[risk]} label={riskLabel[risk]} />
}

export function SeverityBadge({ severity }: { severity: AlertSeverity }) {
  return <Badge color={severityColor[severity]} label={severityLabel[severity]} />
}
