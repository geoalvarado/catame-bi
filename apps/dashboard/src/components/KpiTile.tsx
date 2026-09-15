interface KpiTileProps {
  label: string
  value: string
  hint?: string
  accent?: string
}

export function KpiTile({ label, value, hint, accent = '#0b0b0b' }: KpiTileProps) {
  return (
    <div className="rounded-lg border border-[#e1e0d9] bg-[#fcfcfb] p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-[#898781]">{label}</p>
      <p className="mt-1 text-2xl font-semibold" style={{ color: accent }}>
        {value}
      </p>
      {hint && <p className="mt-1 text-xs text-[#52514e]">{hint}</p>}
    </div>
  )
}
