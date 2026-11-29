import { useReservations } from '../../../hooks/useReservations'
import Skeleton from '../../../components/Skeleton'
import ErrorState from '../../../components/ErrorState'
import EmptyCard from '../../../components/EmptyCard'
import NextClassCard from '../../../components/NextClassCard'

function NextClassSection() {
  const { reservations, error, isLoading, isRefreshing, reload } = useReservations()

  // Dato derivado: no se guarda en estado, se calcula con lo que ya hay en el Context
  const nextClass = reservations?.upcoming.find((session) => session.status === 'reserved') ?? null

  return (
    <section className={isRefreshing ? 'opacity-60 transition-opacity' : 'transition-opacity'}>
      <h2 className="mb-3 text-lg font-extrabold">Próxima clase</h2>

      {isLoading && <Skeleton className="h-24 rounded-3xl" />}
      {!isLoading && error && <ErrorState message={error} onRetry={reload} />}
      {!isLoading && !error && nextClass && <NextClassCard nextClass={nextClass} />}
      {!isLoading && !error && !nextClass && (
        <EmptyCard message="No tienes clases reservadas" actionLabel="Reservar una clase" to="/clases" />
      )}
    </section>
  )
}

export default NextClassSection