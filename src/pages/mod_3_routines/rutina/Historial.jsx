import { useCallback } from 'react'
import { useNavigate } from 'react-router'
import { useAuth } from '../../../hooks/useAuth'
import { useAsync } from '../../../hooks/useAsync'
import { getWorkoutHistory } from '../../../services/routines'
import { formatDate } from '../../../lib/dates'
import Skeleton from '../../../components/Skeleton'
import ErrorState from '../../../components/ErrorState'
import EmptyCard from '../../../components/EmptyCard'

function Historial() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const fetchHistory = useCallback(() => getWorkoutHistory(user.id), [user.id])
  const { data: history, error, isLoading, reload } = useAsync(fetchHistory)

  return (
    <>
      <button type="button" onClick={() => navigate('/rutina')} className="text-sm font-semibold text-brand-700">
        ← Rutina
      </button>
      <h1 className="mt-6 text-2xl font-extrabold">Historial de entrenamientos</h1>

      <div className="mt-6">
        {isLoading && (
          <div className="space-y-3">
            <Skeleton className="h-20 rounded-3xl" />
            <Skeleton className="h-20 rounded-3xl" />
            <Skeleton className="h-20 rounded-3xl" />
          </div>
        )}

        {!isLoading && error && <ErrorState message={error} onRetry={reload} />}

        {!isLoading && !error && history.length === 0 && (
          <EmptyCard message="Aún no registraste entrenamientos" actionLabel="Ir a mi rutina" to="/rutina" />
        )}

        {!isLoading && !error && history.length > 0 && (
          <ul className="space-y-3">
            {history.map((workout) => (
              <li
                key={workout.date}
                className="flex items-center justify-between gap-3 rounded-3xl bg-white p-4 ring-1 ring-brand-100"
              >
                <div className="min-w-0">
                  <p className="font-bold">{workout.dayName}</p>
                  <p className="text-sm text-slate-500">{formatDate(workout.date)}</p>
                  <p className="text-sm font-semibold text-brand-700">
                    {workout.completedSets} de {workout.totalSets} series · {workout.percent}%
                  </p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                    workout.percent === 100
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-amber-50 text-amber-700'
                  }`}
                >
                  {workout.percent === 100 ? 'Completo' : 'Parcial'}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  )
}

export default Historial
