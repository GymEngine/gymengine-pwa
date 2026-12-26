import { Banknote, LayoutDashboard, LogOut, Tags, UserCog, Users } from 'lucide-react'
import { Link, NavLink, Outlet } from 'react-router'
import MockDataNotice from '../../components/MockDataNotice'
import { useAuth } from '../../hooks/useAuth'
import { areasForRole, roleLabel } from '../../lib/roles'

const NAV_ITEMS = [
  { to: '/dueno', label: 'Panel', icon: LayoutDashboard, end: true },
  { to: '/dueno/ingresos', label: 'Ingresos', icon: Banknote, end: true },
  // Sin "end": la ficha de un socio (/dueno/socios/:id) también deja marcada la pestaña Socios
  { to: '/dueno/socios', label: 'Socios', icon: Users, end: false },
  { to: '/dueno/planes', label: 'Planes', icon: Tags, end: true },
  // Sin "end": la ficha de una persona (/dueno/personal/:id) también deja marcada la pestaña Personal
  { to: '/dueno/personal', label: 'Personal', icon: UserCog, end: false },
]

// Computadora: menú lateral fijo (con acceso a las otras áreas). Celular: barra superior + menú inferior.
function DuenoLayout() {
  const { user, logout } = useAuth()
  // Las otras áreas a las que el dueño también puede entrar (Recepción, Coach)
  const otherAreas = areasForRole(user.role).filter((area) => area.path !== '/dueno')

  return (
    <div className="min-h-dvh bg-brand-50 lg:pl-64">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col bg-white p-5 ring-1 ring-brand-100 lg:flex">
        <p className="text-xl font-extrabold text-brand-700">GymEngine</p>
        <p className="mt-0.5 text-sm text-slate-500">{user.gym.name}</p>

        <nav aria-label="Dueño" className="mt-8 flex flex-col gap-1">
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

        <nav aria-label="Otras áreas" className="mt-6 flex flex-1 flex-col gap-1">
          <p className="px-4 text-xs font-bold tracking-wide text-slate-400 uppercase">Otras áreas</p>
          {otherAreas.map((area) => (
            <Link key={area.path} to={area.path} className="flex min-h-11 items-center rounded-2xl px-4 text-sm font-bold text-slate-600 transition hover:bg-brand-50">
              {area.label}
            </Link>
          ))}
        </nav>

        <div className="border-t border-brand-100 pt-4">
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

      <header className="sticky top-0 z-10 flex items-center justify-between bg-white px-4 py-3 ring-1 ring-brand-100 lg:hidden">
        <div>
          <p className="font-extrabold text-brand-700">Dueño</p>
          <p className="text-xs text-slate-500">{user.gym.name}</p>
        </div>
        <button
          type="button"
          onClick={logout}
          aria-label="Cerrar sesión"
          className="flex size-11 items-center justify-center rounded-full text-red-700 active:scale-95"
        >
          <LogOut size={20} aria-hidden="true" />
        </button>
      </header>

      <main className="mx-auto w-full max-w-5xl px-4 py-6 pb-28 lg:px-8 lg:pb-10">
        <MockDataNotice moduleName={['analytics', 'owner', 'reception']} />
        <Outlet />
      </main>

      {/* grid-flow-col + auto-cols-fr: las pestañas se reparten el ancho sin importar cuántas sean */}
      <nav
        aria-label="Dueño"
        className="fixed inset-x-0 bottom-0 z-10 grid auto-cols-fr grid-flow-col bg-white pb-[env(safe-area-inset-bottom)] ring-1 ring-brand-100 lg:hidden"
      >
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs font-bold ${isActive ? 'text-brand-700' : 'text-slate-500'}`
            }
          >
            <Icon size={20} aria-hidden="true" />
            {label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}

export default DuenoLayout
