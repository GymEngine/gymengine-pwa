import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '../hooks/useAuth' // importa el hook useAuth para acceder al contexto de autenticación

function RequireAuth() {
  const { user, loggedOut } = useAuth() // guarda el usuario autenticado en la variable user
  const location = useLocation() // guarda

  if (!user && loggedOut) {
    return <Navigate to="/" replace />          // cerró sesión: a Bienvenida, sin "from"
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />   // nunca tuvo sesión
  }


  return <Outlet /> // renderiza los componentes hijos si el usuario esta autentificado
}

export default RequireAuth