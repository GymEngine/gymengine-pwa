import { Navigate, Outlet } from 'react-router'
import { useAuth } from '../hooks/useAuth'
import { homeForRole } from '../lib/roles'

// Va DENTRO de <RequireAuth />: aquí `user` ya existe.
// OJO: esto es solo experiencia de usuario. La seguridad real es que la API rechaza (403) lo que tu rol no puede hacer.
function RequireRole({ allow }) {
  const { user } = useAuth()

  if (!allow.includes(user.role)) return <Navigate to={homeForRole(user.role)} replace />

  return <Outlet />
}

export default RequireRole
