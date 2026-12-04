import { useId, useState } from 'react'
import { WorkoutError, saveWorkout } from '../services/routines'
import ExerciseRow from './ExerciseRow'
import BottomSheet from './BottomSheet'

const titles = {
  EMPTY_WORKOUT: 'Aún no marcaste series',
  NOT_TODAY: 'Hoy no toca este día',
  ALREADY_LOGGED: 'Ya lo registraste',
  INVALID_WEIGHT: 'Revisa el peso',
}

// Lista de ejercicios + series + botón de guardar. El padre le pone key={día} para que
// al cambiar de día el estado (las series marcadas) empiece de cero.
function WorkoutTracker({ userId, dayKey, workout, completed, onChange, weights, onWeightChange, lastWeights, isToday, loggedToday, onSaved }) {
  const [isSaving, setIsSaving] = useState(false)
  const [savedLog, setSavedLog] = useState(null)
  const [saveError, setSaveError] = useState(null)
  const progressId = useId()

  // Datos derivados: se calculan en cada render, no se guardan en estado
  const totalSets = workout.exercises.reduce((total, exercise) => total + exercise.sets, 0)
  const doneSets = Object.values(completed).reduce((total, done) => total + done, 0)
  const percent = Math.round((doneSets / totalSets) * 100)
  const isLocked = !isToday || loggedToday

  async function handleSave() {
    setIsSaving(true)

    // El texto de cada campo pasa a número ('62,5' → 62.5). Los campos vacíos no se envían.
    const weightsKg = {}
    for (const [exerciseId, text] of Object.entries(weights)) {
      if (text.trim() !== '') weightsKg[exerciseId] = Number(text.replace(',', '.'))
    }

    try {
      const log = await saveWorkout(userId, dayKey, completed, weightsKg)
      setSavedLog(log)
    } catch (err) {
      setSaveError(err instanceof WorkoutError ? err : new WorkoutError('UNKNOWN', err.message))
    } finally {
      onSaved()
      setIsSaving(false)
    }
  }

  let buttonLabel = 'Terminar entrenamiento'
  if (!isToday) buttonLabel = 'Solo puedes registrar el entrenamiento de hoy'
  else if (loggedToday) buttonLabel = 'Entrenamiento de hoy registrado ✓'
  else if (isSaving) buttonLabel = 'Guardando…'

  return (
    <>
      <div className="mt-6">
        <div className="flex items-baseline justify-between">
          <p id={progressId} className="font-bold">
            {doneSets} de {totalSets} series
          </p>
          <p className="text-sm font-semibold text-slate-500">{percent}%</p>
        </div>
        <div
          role="progressbar"
          aria-labelledby={progressId}
          aria-valuemin={0}
          aria-valuemax={totalSets}
          aria-valuenow={doneSets}
          className="mt-2 h-3 overflow-hidden rounded-full bg-brand-100"
        >
          <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${percent}%` }} />
        </div>
      </div>

      <ul className="mt-5 space-y-3">
        {workout.exercises.map((exercise) => (
          <li key={exercise.id}>
            <ExerciseRow
              exercise={exercise}
              completedSets={completed[exercise.id] ?? 0}
              onChange={(sets) => onChange(exercise.id, sets)}
              weight={weights[exercise.id] ?? ''}
              lastWeight={lastWeights[exercise.id]}
              onWeightChange={(text) => onWeightChange(exercise.id, text)}
              disabled={isLocked || isSaving}
            />
          </li>
        ))}
      </ul>

      {savedLog && (
        <p role="status" className="mt-5 rounded-2xl bg-emerald-50 p-4 text-center font-semibold text-emerald-700">
          ¡Entrenamiento guardado! Hiciste {savedLog.completedSets} de {savedLog.totalSets} series.
        </p>
      )}

      <button
        type="button"
        onClick={handleSave}
        disabled={isLocked || isSaving}
        className="mt-5 w-full rounded-full bg-brand-600 px-6 py-4 font-bold text-white transition active:scale-95 disabled:bg-slate-100 disabled:text-slate-500"
      >
        {buttonLabel}
      </button>

      <BottomSheet
        open={saveError !== null}
        onClose={() => setSaveError(null)}
        title={titles[saveError?.code] ?? 'No se pudo guardar'}
      >
        <p className="mt-2 text-slate-500">{saveError?.message}</p>
        <button
          type="button"
          onClick={() => setSaveError(null)}
          className="mt-6 w-full rounded-full bg-brand-50 px-6 py-4 font-bold text-brand-700 transition active:scale-95"
        >
          Entendido
        </button>
      </BottomSheet>
    </>
  )
}

export default WorkoutTracker