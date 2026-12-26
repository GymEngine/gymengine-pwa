import { CalendarCheck, ClipboardList, Dumbbell, LogOut, Users } from 'lucide-react'
import { NavLink, Outlet } from 'react-router'
import MockDataNotice from '../../components/MockDataNotice'
import OwnerHomeLink from '../../components/OwnerHomeLink'
import { useAuth } from '../../hooks/useAuth'

const NAV_ITEMS = [
  { to: '/coach', label: 'Hoy', icon: CalendarCheck, end: true },
  { to: '/coach/socios', label: 'Mis socios', icon: Users, end: false },
  { to: '/coach/ejercicios', label: 'Ejercicios', icon: Dumbbell, end: false },
  { to: '/coach/rutinas', label: 'Rutinas', icon: ClipboardList, end: false },
]

// Pensado para celular y tablet: barra superior + menú inferior en cualquier tamaño de pantalla
function CoachLayout() {
  const { user, logout } = useAuth()

  return (
    <div className="min-h-dvh bg-brand-50">
      <header className="sticky top-0 z-10 bg-white ring-1 ring-brand-100">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
          <div>
            <p className="font-extrabold text-brand-700">Coach</p>
            <p className="text-xs text-slate-500">
              {user.firstName} · {user.gym.name}
            </p>
          </div>
          <div className="flex items-center">
            <OwnerHomeLink compact />
            <button
              type="button"
              onClick={logout}
              aria-label="Cerrar sesión"
              className="flex size-11 items-center justify-center rounded-full text-red-700 active:scale-95"
            >
              <LogOut size={20} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl px-4 py-6 pb-28">
        <MockDataNotice moduleName={['coach', 'training']} />
        <Outlet />
      </main>

      <nav aria-label="Coach" className="fixed inset-x-0 bottom-0 z-10 bg-white ring-1 ring-brand-100">
        <div className="mx-auto grid max-w-3xl grid-cols-4 pb-[env(safe-area-inset-bottom)]">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs font-bold ${
                  isActive ? 'text-brand-700' : 'text-slate-500'
                }`
              }
            >
              <Icon size={20} aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}

export default CoachLayout
