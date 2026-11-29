import { useContext } from 'react'
import { ReservationsContext } from '../context/ReservationsContext'

export function useReservations() {
  const context = useContext(ReservationsContext)

  if (context === null) {
    throw new Error('useReservations debe usarse dentro de un <ReservationsProvider>')
  }

  return context
}
