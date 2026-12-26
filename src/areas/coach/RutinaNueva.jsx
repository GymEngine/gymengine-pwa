import { ChevronLeft, Plus, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import ErrorState from '../../components/ErrorState'
import FormField from '../../components/FormField'
import SelectField from '../../components/SelectField'
import SubmitButton from '../../components/SubmitButton'
import { todayISO } from '../../lib/dates'
import { validateRoutine } from '../../lib/validators'
import { listCoachMembers } from '../../services/coach'
import { createRoutine, listExercises, WEEKDAY_OPTIONS } from '../../services/training'

// Cada día y cada ejercicio llevan una "key" propia (no su posición): así, al borrar uno del medio,
// React no mezcla los campos de las demás filas.
function newExerciseRow() {
  return { key: crypto.randomUUID(), exerciseId: '', sets: '3', reps: '8-12', rest: '90' }
}

function newDay(number) {
  return { key: crypto.randomUUID(), name: `Día ${number}`, weekday: '', exercises: [newExerciseRow()] }
}

function RutinaNueva() {
  const navigate = useNavigate()
  const [values, setValues] = useState(() => ({ name: '', kind: 'template', memberId: '', startsAt: todayISO(), days: [newDay(1)] }))
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [retryKey, setRetryKey] = useState(0)
  const [data, setData] = useState({ key: null, exercises: [], members: [], error: '' })
  const isLoadingData = data.key !== retryKey

  useEffect(() => {
    let ignore = false

    Promise.all([listExercises({}), listCoachMembers()])
      .then(([exercises, members]) => {
        if (!ignore) setData({ key: retryKey, exercises, members, error: '' })
      })
      .catch((error) => {
        if (!ignore) setData({ key: retryKey, exercises: [], members: [], error: error.message })
      })

    return () => {
      ignore = true
    }
  }, [retryKey])

  // Todos los cambios al estado anidado crean copias nuevas (map/filter/spread), nunca modifican lo anterior
  function clearError(...names) {
    setErrors((current) => {
      const next = { ...current }
      for (const name of names) delete next[name]
      return next
    })
    setServerError('')
  }

  function setField(name, value) {
    setValues((current) => ({ ...current, [name]: value }))
    clearError(name)
  }

  function addDay() {
    setValues((current) => ({ ...current, days: [...current.days, newDay(current.days.length + 1)] }))
    clearError('days')
  }

  function removeDay(dayKey) {
    setValues((current) => ({ ...current, days: current.days.filter((day) => day.key !== dayKey) }))
  }

  function updateDay(dayKey, changes) {
    setValues((current) => ({
      ...current,
      days: current.days.map((day) => (day.key === dayKey ? { ...day, ...changes } : day)),
    }))
  }

  function addExercise(dayKey) {
    setValues((current) => ({
      ...current,
      days: current.days.map((day) => (day.key === dayKey ? { ...day, exercises: [...day.exercises, newExerciseRow()] } : day)),
    }))
    clearError(`day-${dayKey}-exercises`)
  }

  function removeExercise(dayKey, rowKey) {
    setValues((current) => ({
      ...current,
      days: current.days.map((day) => (day.key === dayKey ? { ...day, exercises: day.exercises.filter((row) => row.key !== rowKey) } : day)),
    }))
  }

  function updateExercise(dayKey, rowKey, field, value) {
    setValues((current) => ({
      ...current,
      days: current.days.map((day) =>
        day.key === dayKey
          ? { ...day, exercises: day.exercises.map((row) => (row.key === rowKey ? { ...row, [field]: value } : row)) }
          : day,
      ),
    }))
    clearError(`ex-${rowKey}-${field}`)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const isTemplate = values.kind === 'template'
    const payload = { ...values, isTemplate }
    const newErrors = validateRoutine(payload)
    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) return

    setIsSaving(true)
    try {
      const routine = await createRoutine({
        name: values.name,
        isTemplate,
        memberId: isTemplate ? null : values.memberId,
        startsAt: isTemplate ? null : values.startsAt,
        days: values.days.map((day) => ({
          name: day.name,
          weekday: day.weekday,
          exercises: day.exercises.map((row) => ({ exerciseId: row.exerciseId, sets: row.sets, reps: row.reps, rest: row.rest })),
        })),
      })
      navigate(`/coach/rutinas/${routine.id}`, { state: { notice: `Rutina "${routine.name}" creada.` } })
    } catch (error) {
      // Los errores anidados del API llegan sin el número de fila (ver guía): se muestra el mensaje general
      setServerError(error.message)
      setIsSaving(false)
    }
  }

  const exerciseOptions = [{ value: '', label: 'Elige un ejercicio' }, ...data.exercises.map((exercise) => ({ value: String(exercise.id), label: `${exercise.name} · ${exercise.groupName}` }))]
  const memberOptions = [{ value: '', label: 'Elige un socio' }, ...data.members.map((member) => ({ value: String(member.id), label: member.fullName }))]
  const weekdayOptions = [{ value: '', label: 'Sin día fijo' }, ...WEEKDAY_OPTIONS.map((option) => ({ value: option.value, label: option.label }))]

  return (
    <div>
      <Link to="/coach/rutinas" className="-ml-2 inline-flex min-h-11 items-center gap-1 rounded-full px-2 text-sm font-bold text-brand-700">
        <ChevronLeft size={18} aria-hidden="true" />
        Rutinas
      </Link>
      <h1 className="mt-2 text-2xl font-extrabold">Nueva rutina</h1>

      {data.error && !isLoadingData && (
        <div className="mt-4">
          <ErrorState message={data.error} onRetry={() => setRetryKey((current) => current + 1)} />
        </div>
      )}

      {isLoadingData && <p role="status" className="mt-6 text-center text-slate-500">Cargando ejercicios…</p>}

      {!isLoadingData && !data.error && (
        <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-5">
          {serverError && (
            <div role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
              {serverError}
            </div>
          )}

          <section aria-label="Datos de la rutina" className="space-y-4 rounded-3xl bg-white p-5 ring-1 ring-brand-100">
            <FormField label="Nombre de la rutina" name="name" value={values.name} onChange={(event) => setField('name', event.target.value)} error={errors.name} autoComplete="off" />

            <fieldset>
              <legend className="mb-1.5 text-sm font-semibold text-slate-700">¿Para quién es?</legend>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { value: 'template', label: 'Plantilla' },
                  { value: 'member', label: 'Un socio' },
                ].map((option) => (
                  <label
                    key={option.value}
                    className={`flex min-h-12 cursor-pointer items-center justify-center rounded-2xl text-sm font-bold ring-1 ${
                      values.kind === option.value ? 'bg-brand-600 text-white ring-brand-600' : 'bg-white text-slate-600 ring-brand-100'
                    }`}
                  >
                    <input
                      type="radio"
                      name="kind"
                      value={option.value}
                      checked={values.kind === option.value}
                      onChange={() => {
                        setField('kind', option.value)
                        clearError('memberId', 'startsAt')
                      }}
                      className="sr-only"
                    />
                    {option.label}
                  </label>
                ))}
              </div>
            </fieldset>

            {values.kind === 'member' && (
              <>
                <SelectField label="Socio" name="memberId" value={values.memberId} onChange={(event) => setField('memberId', event.target.value)} error={errors.memberId} options={memberOptions} />
                <FormField label="Empieza el" name="startsAt" type="date" value={values.startsAt} onChange={(event) => setField('startsAt', event.target.value)} error={errors.startsAt} />
              </>
            )}
          </section>

          {errors.days && (
            <p role="alert" className="text-sm font-medium text-red-600">
              {errors.days}
            </p>
          )}

          {values.days.map((day, dayIndex) => (
            <section key={day.key} aria-label={`Día ${dayIndex + 1}`} className="space-y-4 rounded-3xl bg-white p-5 ring-1 ring-brand-100">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg font-extrabold">Día {dayIndex + 1}</h2>
                <button
                  type="button"
                  onClick={() => removeDay(day.key)}
                  aria-label={`Quitar día ${dayIndex + 1}`}
                  className="-m-1 flex size-11 items-center justify-center rounded-full text-red-700 active:scale-95"
                >
                  <Trash2 size={18} aria-hidden="true" />
                </button>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <FormField
                  label="Nombre del día"
                  name={`day-${day.key}-name`}
                  value={day.name}
                  onChange={(event) => {
                    updateDay(day.key, { name: event.target.value })
                    clearError(`day-${day.key}-name`)
                  }}
                  error={errors[`day-${day.key}-name`]}
                  autoComplete="off"
                />
                <SelectField
                  label="Día de la semana"
                  name={`day-${day.key}-weekday`}
                  value={day.weekday}
                  onChange={(event) => updateDay(day.key, { weekday: event.target.value })}
                  options={weekdayOptions}
                />
              </div>

              {errors[`day-${day.key}-exercises`] && (
                <p role="alert" className="text-sm font-medium text-red-600">
                  {errors[`day-${day.key}-exercises`]}
                </p>
              )}

              <ul className="space-y-3">
                {day.exercises.map((row, rowIndex) => (
                  <li key={row.key} className="rounded-2xl bg-brand-50 p-3">
                    <div className="flex items-start gap-2">
                      <div className="min-w-0 flex-1">
                        <SelectField
                          label={`Ejercicio ${rowIndex + 1}`}
                          name={`ex-${row.key}-exerciseId`}
                          value={row.exerciseId}
                          onChange={(event) => updateExercise(day.key, row.key, 'exerciseId', event.target.value)}
                          error={errors[`ex-${row.key}-exerciseId`]}
                          options={exerciseOptions}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => removeExercise(day.key, row.key)}
                        aria-label={`Quitar ejercicio ${rowIndex + 1} del día ${dayIndex + 1}`}
                        className="mt-7 flex size-11 shrink-0 items-center justify-center rounded-full text-red-700 active:scale-95"
                      >
                        <Trash2 size={18} aria-hidden="true" />
                      </button>
                    </div>
                    <div className="mt-3 grid grid-cols-3 gap-2">
                      <FormField label="Series" name={`ex-${row.key}-sets`} inputMode="numeric" value={row.sets} onChange={(event) => updateExercise(day.key, row.key, 'sets', event.target.value)} error={errors[`ex-${row.key}-sets`]} autoComplete="off" />
                      <FormField label="Reps" name={`ex-${row.key}-reps`} value={row.reps} onChange={(event) => updateExercise(day.key, row.key, 'reps', event.target.value)} error={errors[`ex-${row.key}-reps`]} autoComplete="off" />
                      <FormField label="Pausa (s)" name={`ex-${row.key}-rest`} inputMode="numeric" value={row.rest} onChange={(event) => updateExercise(day.key, row.key, 'rest', event.target.value)} error={errors[`ex-${row.key}-rest`]} autoComplete="off" />
                    </div>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={() => addExercise(day.key)}
                className="flex min-h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-bold text-brand-700 ring-1 ring-brand-100 transition active:scale-95"
              >
                <Plus size={18} aria-hidden="true" />
                Agregar ejercicio
              </button>
            </section>
          ))}

          <button
            type="button"
            onClick={addDay}
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-white px-5 font-bold text-brand-700 ring-1 ring-brand-100 transition active:scale-95"
          >
            <Plus size={18} aria-hidden="true" />
            Agregar día
          </button>

          <SubmitButton isLoading={isSaving} text="Guardando...">
            Guardar rutina
          </SubmitButton>
        </form>
      )}
    </div>
  )
}

export default RutinaNueva
