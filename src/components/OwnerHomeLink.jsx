import { LayoutDashboard } from 'lucide-react'
import { Link } from 'react-router'
import { useAuth } from '../hooks/useAuth'
import { ROLES } from '../lib/roles'

// El dueño puede entrar a Recepción y al Coach; este enlace le permite volver a su panel.
// Para cualquier otro rol no se muestra nada. (Es comodidad: la seguridad real la pone la API.)
function OwnerHomeLink({ compact = false }) {
  const { user } = useAuth()
  if (user.role !== ROLES.OWNER) return null

  if (compact) {
    return (
      <Link to="/dueno" aria-label="Panel del dueño" className="flex size-11 items-center justify-center rounded-full text-brand-700 active:scale-95">
        <LayoutDashboard size={20} aria-hidden="true" />
      </Link>
    )
  }

  return (
    <Link
      to="/dueno"
      className="flex min-h-11 items-center gap-3 rounded-2xl bg-brand-50 px-4 text-sm font-bold text-brand-700 transition hover:bg-brand-100"
    >
      <LayoutDashboard size={20} aria-hidden="true" />
      Panel del dueño
    </Link>
  )
}

export default OwnerHomeLink
