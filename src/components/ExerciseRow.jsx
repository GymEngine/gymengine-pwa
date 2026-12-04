import { useId } from 'react'
import { Check } from 'lucide-react'

// Un ejercicio con sus series como botones 1, 2, 3...
// Controlado: el padre guarda cuántas series van (completedSets) y recibe el nuevo número en onChange.
function ExerciseRow({ exercise, completedSets, onChange, weight, lastWeight, onWeightChange, disabled }) {
  const weightId = useId()
  return (
    <div className="rounded-3xl bg-white p-4 ring-1 ring-brand-100">
      <div className="flex items-start justify-between gap-3">
        <p className="min-w-0 font-bold">{exercise.name}</p>
        <span className="shrink-0 rounded-full bg-brand-50 px-3 py-1 text-sm font-semibold text-brand-700">
          {exercise.sets} × {exercise.reps}
        </span>
      </div>

      <ul className="mt-3 flex flex-wrap gap-2">
        {Array.from({ length: exercise.sets }, (_, index) => {
          const setNumber = index + 1
          const isDone = setNumber <= completedSets

          return (
            <li key={setNumber}>
              <button
                type="button"
                disabled={disabled}
                aria-pressed={isDone}
                aria-label={`Serie ${setNumber} de ${exercise.name}${isDone ? ', hecha' : ''}`}
                onClick={() => onChange(completedSets === setNumber ? setNumber - 1 : setNumber)}
                className={`flex size-11 items-center justify-center rounded-full text-sm font-bold transition active:scale-95 disabled:opacity-60 ${
                  isDone ? 'bg-emerald-500 text-white' : 'bg-white text-slate-500 ring-1 ring-brand-100'
                }`}
              >
                {isDone ? <Check size={18} /> : setNumber}
              </button>
            </li>
          )
        })}
      </ul>

      <div className="mt-3 flex items-center gap-3">
        <label htmlFor={weightId} className="text-sm font-semibold text-slate-500">
          Peso (kg)
        </label>
        <input
          id={weightId}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          maxLength={6}
          value={weight}
          onChange={(event) => onWeightChange(event.target.value)}
          disabled={disabled}
          placeholder={lastWeight ? `Última vez: ${lastWeight}` : 'Opcional'}
          className="w-36 rounded-2xl bg-white px-4 py-2 text-base ring-1 ring-brand-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 disabled:opacity-60"
        />
      </div>
    </div>
  )
}

export default ExerciseRow