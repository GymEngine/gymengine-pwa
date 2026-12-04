import { useCallback, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { useAuth } from '../../../hooks/useAuth'
import { useAsync } from '../../../hooks/useAsync'
import { getRoutine } from '../../../services/routines'
import { formatDate } from '../../../lib/dates'
import DayChips from '../../../components/DayChips'
import WorkoutTracker from '../../../components/WorkoutTracker'
import Skeleton from '../../../components/Skeleton'
import ErrorState from '../../../components/ErrorState'
import EmptyCard from '../../../components/EmptyCard'
import BottomSheet from '../../../components/BottomSheet'

function RoutineView({ userId, routine, isRefreshing, reload }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const [marks, setMarks] = useState({ dayKey: null, completed: {}, weights: {} })
  const [pendingDay, setPendingDay] = useState(null)

  // El día viene de la URL (texto que controla el usuario): se valida antes de usarlo
  const dayParam = searchParams.get('dia')
  const selectedKey = routine.days.some((day) => day.key === dayParam) ? dayParam : routine.todayKey
  const selectedDay = routine.days.find((day) => day.key === selectedKey)

  // Las series marcadas pertenecen a UN día: si la URL apunta a otro, para esta pantalla no hay nada marcado
  const completed = marks.dayKey === selectedKey ? marks.completed : {}
  const weights = marks.dayKey === selectedKey ? marks.weights : {}
  const doneSets = Object.values(completed).reduce((total, done) => total + done, 0)
  const hasUnsavedSets = !routine.loggedToday && doneSets > 0

  function goToDay(key) {
    const next = new URLSearchParams(searchParams)

    if (key === routine.todayKey) {
      next.delete('dia')
    } else {
      next.set('dia', key)
    }

    setSearchParams(next, { replace: true })
  }

  function handleMark(exerciseId, sets) {
    setMarks({ dayKey: selectedKey, completed: { ...completed, [exerciseId]: sets }, weights })
  }

  function handleWeight(exerciseId, text) {
    setMarks({ dayKey: selectedKey, completed, weights: { ...weights, [exerciseId]: text } })
  }

  function handleSelect(key) {
    if (key === selectedKey) return
    if (hasUnsavedSets) {
      setPendingDay(key)
    } else {
      setMarks({ dayKey: null, completed: {}, weights: {} })
      goToDay(key)
    }
  }

  function handleConfirmChange() {
    if (!pendingDay) return
    const key = pendingDay
    setPendingDay(null)
    setMarks({ dayKey: null, completed: {}, weights: {} })
    goToDay(key)
  }

  return (
    <div className={isRefreshing ? 'opacity-60 transition-opacity' : 'transition-opacity'}>
      <p className="mt-1 text-slate-500">{routine.name}</p>

      <p
        className={`mt-3 rounded-2xl px-4 py-3 text-sm font-semibold ${
          routine.week.trainedDays >= routine.week.plannedDays
            ? 'bg-emerald-50 text-emerald-700'
            : 'bg-white text-slate-700 ring-1 ring-brand-100'
        }`}
      >
        {routine.week.trainedDays >= routine.week.plannedDays
          ? `¡Semana completa! Entrenaste ${routine.week.trainedDays} de ${routine.week.plannedDays} días.`
          : `Esta semana: ${routine.week.trainedDays} de ${routine.week.plannedDays} días entrenados.`}
      </p>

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
          completed={completed}
          onChange={handleMark}
          weights={weights}
          onWeightChange={handleWeight}
          lastWeights={routine.lastWeights}
          isToday={selectedKey === routine.todayKey}
          loggedToday={routine.loggedToday}
          onSaved={reload}
        />
      ) : (
        <div className="mt-4">
          <EmptyCard message="Día de descanso: tu cuerpo también entrena mientras se recupera." />
        </div>
      )}

      <BottomSheet open={pendingDay !== null} onClose={() => setPendingDay(null)} title="¿Cambiar de día?">
        <p className="mt-2 text-slate-500">
          Tienes {doneSets} {doneSets === 1 ? 'serie marcada' : 'series marcadas'} sin guardar. Si cambias de día, se perderán.
        </p>
        <div className="mt-6 space-y-3">
          <button
            type="button"
            onClick={handleConfirmChange}
            className="w-full rounded-full bg-red-600 px-6 py-4 font-bold text-white transition active:scale-95"
          >
            Sí, cambiar de día
          </button>
          <button
            type="button"
            onClick={() => setPendingDay(null)}
            className="w-full rounded-full bg-brand-50 px-6 py-4 font-bold text-brand-700 transition active:scale-95"
          >
            Seguir aquí
          </button>
        </div>
      </BottomSheet>
    </div>
  )
}

function Rutina() {
  const { user } = useAuth()

  const fetchRoutine = useCallback(() => getRoutine(user.id), [user.id])
  const { data: routine, error, isLoading, isRefreshing, reload } = useAsync(fetchRoutine)

  return (
    <>
      <header className="flex items-start justify-between gap-3">
        <h1 className="text-2xl font-extrabold">Rutina</h1>
        <Link
          to="/rutina/historial"
          className="rounded-full bg-white px-4 py-2 text-sm font-bold text-brand-700 ring-1 ring-brand-100"
        >
          Historial
        </Link>
      </header>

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