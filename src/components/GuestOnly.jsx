import { Navigate, Outlet } from 'react-router'
import { useAuth } from '../hooks/useAuth'

function GuestOnly() {
    const { user } = useAuth() // guarda el usuario autenticado en la variable user

    if (user) { // si hay usuario autenticado, redirige a la página de inicio
        return <Navigate to="/inicio" replace />
    }

    return <Outlet />
}

export default GuestOnly
