import { NavLink, Outlet } from 'react-router-dom'

const navItems = [
  { to: '/', label: 'Inventario', end: true },
  { to: '/trends', label: 'Tendencias' },
  { to: '/alerts', label: 'Alertas' },
  { to: '/forecasts', label: 'Pronósticos' },
  { to: '/categories', label: 'Categorías' },
]

export function Layout() {
  return (
    <div className="min-h-screen bg-[#f9f9f7]">
      <header className="border-b border-[#e1e0d9] bg-[#fcfcfb]">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-lg font-semibold text-[#0b0b0b]">Catame BI</h1>
            <p className="text-sm text-[#52514e]">Cátame Gourmet — inventario y pronósticos</p>
          </div>
          <nav className="flex flex-wrap gap-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                    isActive ? 'bg-[#2a78d6] text-white' : 'text-[#52514e] hover:bg-[#e1e0d9]/60'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  )
}
