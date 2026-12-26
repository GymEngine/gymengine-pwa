import { Banknote, House, LogOut, Ticket, UserPlus, Users } from 'lucide-react'
import { NavLink, Outlet } from 'react-router'
import MockDataNotice from '../../components/MockDataNotice'
import OwnerHomeLink from '../../components/OwnerHomeLink'
import { useAuth } from '../../hooks/useAuth'
import { roleLabel } from '../../lib/roles'

const NAV_ITEMS = [
  { to: '/recepcion', label: 'Inicio', icon: House, end: true },
  { to: '/recepcion/socios', label: 'Socios', icon: Users, end: true },
  { to: '/recepcion/socios/nuevo', label: 'Nuevo socio', shortLabel: 'Nuevo', icon: UserPlus, end: true },
  { to: '/recepcion/pases', label: 'Pases', icon: Ticket, end: true },
  { to: '/recepcion/caja', label: 'Caja', icon: Banknote, end: true },
]

// Pantalla de escritorio: menú lateral fijo. Celular: barra superior + menú inferior.
function RecepcionLayout() {
  const { user, logout } = useAuth()

  return (
    <div className="min-h-dvh bg-brand-50 lg:pl-64">
      {/* Menú lateral (solo computadora) */}
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col bg-white p-5 ring-1 ring-brand-100 lg:flex">
        <p className="text-xl font-extrabold text-brand-700">GymEngine</p>
        <p className="mt-0.5 text-sm text-slate-500">{user.gym.name}</p>

        <nav aria-label="Recepción" className="mt-8 flex flex-1 flex-col gap-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex min-h-11 items-center gap-3 rounded-2xl px-4 text-sm font-bold transition ${
                  isActive ? 'bg-brand-100 text-brand-700' : 'text-slate-600 hover:bg-brand-50'
                }`
              }
            >
              <Icon size={20} aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-brand-100 pt-4">
          <div className="mb-3 empty:hidden">
            <OwnerHomeLink />
          </div>
          <p className="truncate text-sm font-bold">
            {user.firstName} {user.lastName}
          </p>
          <p className="text-xs text-slate-500">{roleLabel(user.role)}</p>
          <button
            type="button"
            onClick={logout}
            className="mt-3 flex min-h-11 w-full items-center gap-2 rounded-2xl px-4 text-sm font-bold text-red-700 transition hover:bg-red-50"
          >
            <LogOut size={18} aria-hidden="true" />
            Cerrar sesión
          </button>
        </div>
      </aside>

      {/* Barra superior (solo celular) */}
      <header className="sticky top-0 z-10 flex items-center justify-between bg-white px-4 py-3 ring-1 ring-brand-100 lg:hidden">
        <div>
          <p className="font-extrabold text-brand-700">Recepción</p>
          <p className="text-xs text-slate-500">{user.gym.name}</p>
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
      </header>

      <main className="mx-auto w-full max-w-5xl px-4 py-6 pb-28 lg:px-8 lg:pb-10">
        <MockDataNotice moduleName="reception" />
        <Outlet />
      </main>

      {/* Menú inferior (solo celular) */}
      <nav
        aria-label="Recepción"
        className="fixed inset-x-0 bottom-0 z-10 grid grid-cols-5 bg-white pb-[env(safe-area-inset-bottom)] ring-1 ring-brand-100 lg:hidden"
      >
        {NAV_ITEMS.map(({ to, label, shortLabel, icon: Icon, end }) => (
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
            {shortLabel ?? label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}

export default RecepcionLayout
