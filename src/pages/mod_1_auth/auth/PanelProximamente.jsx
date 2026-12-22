import { LayoutDashboard } from 'lucide-react'
import { Link, Navigate } from 'react-router'
import { useAuth } from '../../../hooks/useAuth'
import { ROLES, areasForRole, roleLabel } from '../../../lib/roles'

// Pantalla temporal para los roles que aún no tienen app propia (Recepción, Coach, Dueño)
function PanelProximamente() {
  const { user, logout } = useAuth()

  // Un socio no tiene nada que hacer aquí
  if (user.role === ROLES.MEMBER) return <Navigate to="/inicio" replace />

  const areas = areasForRole(user.role)

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-4 px-6 text-center">
      <LayoutDashboard size={40} className="text-brand-600" aria-hidden="true" />
      <h1 className="text-2xl font-extrabold">Tu panel está en camino</h1>
      <p className="text-slate-500">
        Hola, {user.firstName}. Entraste como <strong>{roleLabel(user.role)}</strong> en {user.gym.name}. Estamos
        construyendo las pantallas de tu rol; por ahora esta app es para socios.
      </p>
      {areas.length > 0 && (
        <nav aria-label="Áreas disponibles" className="flex w-full flex-col gap-2">
          {areas.map((area) => (
            <Link
              key={area.path}
              to={area.path}
              className="flex min-h-12 items-center justify-center rounded-full bg-brand-600 px-6 font-bold text-white transition active:scale-95"
            >
              Ir a {area.label}
            </Link>
          ))}
        </nav>
      )}
      <button
        type="button"
        onClick={logout}
        className="min-h-11 rounded-full bg-white px-6 font-bold text-red-700 ring-1 ring-red-200 transition active:scale-95"
      >
        Cerrar sesión
      </button>
    </main>
  )
}

export default PanelProximamente
