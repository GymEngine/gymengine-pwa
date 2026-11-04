import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '../hooks/useAuth' // importa el hook useAuth para acceder al contexto de autenticación

function RequireAuth() {
  const { user } = useAuth() // guarda el usuario autenticado en la variable user
  const location = useLocation() // guarda

  if (!user) { // si no hay usuario autenticado, redirige a la página de login
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return <Outlet /> // renderiza los componentes hijos si el usuario esta autentificado
}

export default RequireAuth