import { Link } from 'react-router'
import { CalendarCheck, ChevronRight, Crown, Lock, LogOut, Receipt, ShieldCheck, UserPen } from 'lucide-react'
import { useAuth } from '../../../../hooks/useAuth'
import { getInitials } from '../../../../lib/profile'
import MembershipSection from '../../../mod_4_workouts/inicio/MembershipSection'

const MENU = [
  { to: '/perfil/editar', label: 'Editar perfil', description: 'Nombre, apellido y celular', icon: UserPen },
  { to: '/perfil/membresia', label: 'Membresía y planes', description: 'Renueva o cambia tu plan', icon: Crown },
  { to: '/perfil/pagos', label: 'Historial de pagos', description: 'Tus pagos y comprobantes', icon: Receipt },
  { to: '/perfil/asistencias', label: 'Asistencias', description: 'Tus visitas y tu racha', icon: CalendarCheck },
  { to: '/perfil/seguridad', label: 'Seguridad', description: 'Cambia tu contraseña', icon: ShieldCheck },
  { to: '/perfil/privacidad', label: 'Privacidad', description: 'Tus datos y consentimientos', icon: Lock },
]

function Perfil() {
  const { user, logout } = useAuth()
  const fullName = [user.firstName, user.lastName].filter(Boolean).join(' ')

  return (
    <>
      <h1 className="text-2xl font-extrabold">Mi perfil</h1>

      <section className="mt-5 flex items-center gap-4 rounded-3xl bg-white p-5 ring-1 ring-brand-100">
        <div
          aria-hidden="true"
          className="flex size-16 shrink-0 items-center justify-center rounded-full bg-brand-600 text-xl font-extrabold text-white"
        >
          {getInitials(user.firstName, user.lastName)}
        </div>
        <div className="min-w-0">
          <p className="truncate text-lg font-extrabold">{fullName}</p>
          <p className="truncate text-sm text-slate-500">{user.email}</p>
        </div>
      </section>

      <section className="mt-6">
        <MembershipSection userId={user.id} />
      </section>

      <nav aria-label="Secciones del perfil" className="mt-6">
        <ul className="divide-y divide-brand-50 overflow-hidden rounded-3xl bg-white ring-1 ring-brand-100">
          {MENU.map(({ to, label, description, icon: Icon }) => (
            <li key={to}>
              <Link to={to} className="flex min-h-16 items-center gap-3 px-4 py-3 transition active:bg-brand-50">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700">
                  <Icon size={20} aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-bold">{label}</span>
                  <span className="block text-sm text-slate-500">{description}</span>
                </span>
                <ChevronRight size={20} className="shrink-0 text-slate-400" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <button
        type="button"
        onClick={logout}
        className="mt-6 flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-white px-6 py-3 font-bold text-red-600 ring-1 ring-red-100 transition active:scale-95"
      >
        <LogOut size={18} aria-hidden="true" />
        Cerrar sesión
      </button>
    </>
  )
}

export default Perfil