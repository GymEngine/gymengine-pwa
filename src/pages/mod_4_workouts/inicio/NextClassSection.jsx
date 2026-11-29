import { useCallback } from 'react'
import { useAsync } from '../../../hooks/useAsync'
import { getNextReservation } from '../../../services/classes'
import Skeleton from '../../../components/Skeleton'
import ErrorState from '../../../components/ErrorState'
import EmptyCard from '../../../components/EmptyCard'
import NextClassCard from '../../../components/NextClassCard'

function NextClassSection({ userId, refreshKey }) {
  const fetchNextClass = useCallback(() => getNextReservation(userId), [userId])
  const { data: nextClass, error, isLoading, isRefreshing, reload } = useAsync(fetchNextClass, refreshKey,)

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