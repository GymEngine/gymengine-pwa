import { useCallback } from 'react'
import { useAsync } from '../../../hooks/useAsync'
import { getTodayRoutine } from '../../../services/routines'   
import Skeleton from '../../../components/Skeleton'
import ErrorState from '../../../components/ErrorState'
import EmptyCard from '../../../components/EmptyCard'
import TodayRoutineCard from '../../../components/TodayRoutineCard'

function RoutineSection({ userId, refreshKey }) {
  const fetchTodayRoutine = useCallback(() => getTodayRoutine(userId), [userId])
  const { data: routine, error, isLoading, isRefreshing, reload } = useAsync(
    fetchTodayRoutine,
    refreshKey,
  )

  return (
    <section className={isRefreshing ? 'opacity-60 transition-opacity' : 'transition-opacity'}>
      <h2 className="mb-3 text-lg font-extrabold">Rutina de hoy</h2>

      {isLoading && <Skeleton className="h-44 rounded-3xl" />}
      {!isLoading && error && <ErrorState message={error} onRetry={reload} />}
      {!isLoading && !error && routine && <TodayRoutineCard routine={routine} />}
      {!isLoading && !error && !routine && <EmptyCard message="Hoy no tienes una rutina asignada" />}
    </section>
  )
}

export default RoutineSection