import { NavLink } from 'react-router'
import { House, CalendarDays, Dumbbell, ChartLine, User } from 'lucide-react'

const tabs = [
  { to: '/inicio', label: 'Inicio', icon: House },
  { to: '/clases', label: 'Clases', icon: CalendarDays },
  { to: '/rutina', label: 'Rutina', icon: Dumbbell },
  { to: '/progreso', label: 'Progreso', icon: ChartLine },
  { to: '/perfil', label: 'Perfil', icon: User },
]

function TabBar() {
  return (
    <nav aria-label="Navegación principal" className="fixed inset-x-4 bottom-4 mx-auto max-w-md rounded-full bg-white p-2 shadow-xl shadow-brand-500/20 ring-1 ring-brand-100">
      <ul className="flex">
        {tabs.map(({ to, label, icon: Icon }) => (
          <li key={to} className="flex-1">
            <NavLink to={to} className={({ isActive }) =>`flex flex-col items-center gap-0.5 rounded-full py-2 text-[11px] font-semibold transition ${isActive ? 'bg-brand-100 text-brand-700' : 'text-slate-400'}`}>
              <Icon size={22} />
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export default TabBar