import { Navigate, Outlet } from 'react-router'
import { useAuth } from '../hooks/useAuth'
import { homeForRole } from '../lib/roles'
import SessionLoader from './SessionLoader'

function GuestOnly() {
  const { user, isCheckingSession } = useAuth()

  if (isCheckingSession) return <SessionLoader />
  if (user) return <Navigate to={homeForRole(user.role)} replace />

  return <Outlet />
}

export default GuestOnly
