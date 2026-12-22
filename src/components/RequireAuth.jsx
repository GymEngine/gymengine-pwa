import { Link, Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '../hooks/useAuth'
import ErrorState from './ErrorState'
import SessionLoader from './SessionLoader'

function RequireAuth() {
  const { user, loggedOut, isCheckingSession, sessionError, retrySession } = useAuth()
  const location = useLocation()

  // 1.º esperar la respuesta del servidor (si no, mandaríamos al login a quien SÍ tiene sesión)
  if (isCheckingSession) return <SessionLoader />

  // 2.º si no pudimos comprobar (sin red, servidor caído), NO es lo mismo que "sin sesión": ofrecemos reintentar
  if (sessionError && !user) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-4 px-6">
        <ErrorState message={sessionError} onRetry={retrySession} />
        <Link to="/login" className="text-center text-sm font-bold text-brand-700">
          Ir a iniciar sesión
        </Link>
      </main>
    )
  }

  if (!user && loggedOut) return <Navigate to="/" replace />
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />

  return <Outlet />
}

export default RequireAuth
