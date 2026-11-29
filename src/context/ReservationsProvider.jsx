import { useCallback } from 'react'
import { ReservationsContext } from './ReservationsContext'
import { useAuth } from '../hooks/useAuth'
import { useAsync } from '../hooks/useAsync'
import { getMyReservations } from '../services/classes'

// Pide UNA sola vez 'mis reservas' y las comparte con todas las pantallas privadas.
function ReservationsProvider({ children }) {
  const { user } = useAuth()
  const fetchReservations = useCallback(() => getMyReservations(user.id), [user.id])
  const { data, error, isLoading, isRefreshing, reload } = useAsync(fetchReservations)

  return (
    <ReservationsContext.Provider value={{ reservations: data, error, isLoading, isRefreshing, reload }}>
      {children}
    </ReservationsContext.Provider>
  )
}

export default ReservationsProvider
