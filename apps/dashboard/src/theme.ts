// Chart color roles from the dataviz skill's validated default palette.
// Categorical hues are assigned in fixed order — never cycled or reassigned by rank.

export const chrome = {
  surface: '#fcfcfb',
  page: '#f9f9f7',
  ink: '#0b0b0b',
  inkSecondary: '#52514e',
  inkMuted: '#898781',
  gridline: '#e1e0d9',
  baseline: '#c3c2b7',
}

export const status = {
  good: '#0ca30c',
  warning: '#fab219',
  serious: '#ec835a',
  critical: '#d03b3b',
}

export const riskColor: Record<'low' | 'medium' | 'high', string> = {
  low: status.good,
  medium: status.warning,
  high: status.critical,
}

export const severityColor: Record<'medium' | 'high' | 'critical', string> = {
  medium: status.warning,
  high: status.serious,
  critical: status.critical,
}

export const categorical = ['#2a78d6', '#eb6834', '#1baf7a', '#eda100', '#e87ba4', '#008300', '#4a3aa7', '#e34948']
