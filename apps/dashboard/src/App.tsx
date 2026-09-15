import { Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { InventoryOverview } from './pages/InventoryOverview'
import { TrendAnalysis } from './pages/TrendAnalysis'
import { LowStockAlerts } from './pages/LowStockAlerts'
import { ForecastPanel } from './pages/ForecastPanel'
import { CategoryDrillDown } from './pages/CategoryDrillDown'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<InventoryOverview />} />
        <Route path="trends" element={<TrendAnalysis />} />
        <Route path="alerts" element={<LowStockAlerts />} />
        <Route path="forecasts" element={<ForecastPanel />} />
        <Route path="categories" element={<CategoryDrillDown />} />
      </Route>
    </Routes>
  )
}
