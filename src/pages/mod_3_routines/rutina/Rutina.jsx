import { useCallback } from 'react'
import { useSearchParams } from 'react-router'
import { useAuth } from '../../../hooks/useAuth'
import { useAsync } from '../../../hooks/useAsync'
import { getRoutine } from '../../../services/routines'
import { formatDate } from '../../../lib/dates'
import DayChips from '../../../components/DayChips'
import WorkoutTracker from '../../../components/WorkoutTracker'
import Skeleton from '../../../components/Skeleton'
import ErrorState from '../../../components/ErrorState'
import EmptyCard from '../../../components/EmptyCard'

function RoutineView({ userId, routine, isRefreshing, reload }) {
  const [searchParams, setSearchParams] = useSearchParams()

  // El día viene de la URL (texto que controla el usuario): se valida antes de usarlo
  const dayParam = searchParams.get('dia')
  const selectedKey = routine.days.some((day) => day.key === dayParam) ? dayParam : routine.todayKey
  const selectedDay = routine.days.find((day) => day.key === selectedKey)

  function handleSelect(key) {
    const next = new URLSearchParams(searchParams)

    if (key === routine.todayKey) {
      next.delete('dia')
    } else {
      next.set('dia', key)
    }

    setSearchParams(next, { replace: true })
  }

  return (
    <div className={isRefreshing ? 'opacity-60 transition-opacity' : 'transition-opacity'}>
      <p className="mt-1 text-slate-500">{routine.name}</p>

      {routine.lastWorkout && (
        <p className="mt-3 rounded-2xl bg-brand-50 px-4 py-3 text-sm text-brand-700">
          Último entrenamiento: <strong>{formatDate(routine.lastWorkout.date)}</strong> ·{' '}
          {routine.lastWorkout.completedSets} de {routine.lastWorkout.totalSets} series
        </p>
      )}

      <div className="mt-5">
        <DayChips days={routine.days} selected={selectedKey} todayKey={routine.todayKey} onSelect={handleSelect} />
      </div>

      <h2 className="mt-6 text-xl font-extrabold">
        {selectedDay.name}
        {selectedDay.workout && <span className="font-semibold text-slate-500"> · {selectedDay.workout.name}</span>}
      </h2>

      {selectedDay.workout ? (
        <WorkoutTracker
          key={selectedKey}
          userId={userId}
          dayKey={selectedKey}
          workout={selectedDay.workout}
          isToday={selectedKey === routine.todayKey}
          loggedToday={routine.loggedToday}
          onSaved={reload}
        />
      ) : (
        <div className="mt-4">
          <EmptyCard message="Día de descanso: tu cuerpo también entrena mientras se recupera." />
        </div>
      )}
    </div>
  )
}

function Rutina() {
  const { user } = useAuth()

  const fetchRoutine = useCallback(() => getRoutine(user.id), [user.id])
  const { data: routine, error, isLoading, isRefreshing, reload } = useAsync(fetchRoutine)

  return (
    <>
      <h1 className="text-2xl font-extrabold">Rutina</h1>

      {isLoading && (
        <div className="mt-4 space-y-3">
          <Skeleton className="h-14 rounded-2xl" />
          <Skeleton className="h-28 rounded-3xl" />
          <Skeleton className="h-28 rounded-3xl" />
        </div>
      )}

      {!isLoading && error && (
        <div className="mt-4">
          <ErrorState message={error} onRetry={reload} />
        </div>
      )}

      {!isLoading && !error && !routine && (
        <div className="mt-4">
          <EmptyCard message="Todavía no tienes una rutina asignada. Pídesela a tu entrenador." />
        </div>
      )}

      {!isLoading && !error && routine && (
        <RoutineView userId={user.id} routine={routine} isRefreshing={isRefreshing} reload={reload} />
      )}
    </>
  )
}

export default Rutina