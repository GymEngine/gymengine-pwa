import { CircleCheck, ExternalLink, LoaderCircle, Plus, Search, Trash2, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import ErrorState from '../../components/ErrorState'
import SelectField from '../../components/SelectField'
import { listEquipment, listExercises, listMuscleGroups } from '../../services/training'
import DeleteExerciseDialog from './DeleteExerciseDialog'
import ExerciseDialog from './ExerciseDialog'

const SEARCH_DELAY_MS = 300

function Ejercicios() {
  const [query, setQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [groupId, setGroupId] = useState('')
  const [equipmentId, setEquipmentId] = useState('')
  const [catalogs, setCatalogs] = useState({ groups: [], equipment: [] })
  const [dialog, setDialog] = useState(null) // { type: 'create' } | { type: 'delete', exercise }
  const [notice, setNotice] = useState('')
  const [retryKey, setRetryKey] = useState(0)
  const [result, setResult] = useState({ key: null, exercises: [], error: '' })

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query), SEARCH_DELAY_MS)
    return () => clearTimeout(timer)
  }, [query])

  // Grupos musculares y equipamiento: se cargan una vez para llenar los filtros y el formulario
  useEffect(() => {
    let ignore = false
    Promise.all([listMuscleGroups(), listEquipment()])
      .then(([groups, equipment]) => {
        if (!ignore) setCatalogs({ groups, equipment })
      })
      .catch(() => {
        // sin catálogos los filtros solo muestran "Todos"; la lista de ejercicios muestra su propio error si falla
      })
    return () => {
      ignore = true
    }
  }, [])

  const requestKey = `${debouncedQuery}|${groupId}|${equipmentId}|${retryKey}`
  const isLoading = result.key !== requestKey

  useEffect(() => {
    let ignore = false

    listExercises({ query: debouncedQuery, groupId, equipmentId })
      .then((exercises) => {
        if (!ignore) setResult({ key: requestKey, exercises, error: '' })
      })
      .catch((error) => {
        if (!ignore) setResult({ key: requestKey, exercises: [], error: error.message })
      })

    return () => {
      ignore = true
    }
  }, [debouncedQuery, groupId, equipmentId, requestKey])

  function handleDone(message) {
    setDialog(null)
    setNotice(message)
    setRetryKey((current) => current + 1)
  }

  const hasFilters = debouncedQuery.trim() !== '' || groupId !== '' || equipmentId !== ''

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold">Ejercicios</h1>
        <button
          type="button"
          onClick={() => setDialog({ type: 'create' })}
          className="flex min-h-11 items-center gap-2 rounded-full bg-brand-600 px-5 text-sm font-bold text-white transition active:scale-95"
        >
          <Plus size={18} aria-hidden="true" />
          Nuevo
        </button>
      </div>
      <p className="mt-1 text-slate-500">Catálogo general y ejercicios de tu gimnasio.</p>

      <div className="relative mt-4">
        <label htmlFor="exercise-search" className="sr-only">
          Buscar ejercicio por nombre
        </label>
        <Search size={20} aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-4 my-auto text-slate-400" />
        <input
          id="exercise-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Buscar ejercicio"
          autoComplete="off"
          className="w-full rounded-2xl bg-white py-3.5 pr-4 pl-12 text-base ring-1 ring-brand-100 outline-hidden transition placeholder:text-slate-400 focus:ring-2 focus:ring-brand-500"
        />
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3">
        <SelectField
          label="Grupo muscular"
          name="groupFilter"
          value={groupId}
          onChange={(event) => setGroupId(event.target.value)}
          options={[{ value: '', label: 'Todos' }, ...catalogs.groups.map((group) => ({ value: String(group.id), label: group.name }))]}
        />
        <SelectField
          label="Equipamiento"
          name="equipmentFilter"
          value={equipmentId}
          onChange={(event) => setEquipmentId(event.target.value)}
          options={[{ value: '', label: 'Todos' }, ...catalogs.equipment.map((item) => ({ value: String(item.id), label: item.name }))]}
        />
      </div>

      {notice && (
        <div role="status" className="mt-4 flex items-start gap-3 rounded-2xl bg-emerald-50 p-3 text-sm text-emerald-900 ring-1 ring-emerald-200">
          <CircleCheck size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
          <p className="flex-1">{notice}</p>
          <button type="button" onClick={() => setNotice('')} aria-label="Cerrar aviso" className="-m-2 flex size-10 items-center justify-center">
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      )}

      <div className="mt-5" aria-live="polite">
        {result.error && !isLoading && <ErrorState message={result.error} onRetry={() => setRetryKey((current) => current + 1)} />}

        {isLoading && result.exercises.length === 0 && (
          <p role="status" className="flex items-center justify-center gap-2 py-10 text-slate-500">
            <LoaderCircle size={20} className="animate-spin" aria-hidden="true" />
            Buscando…
          </p>
        )}

        {!result.error && !isLoading && result.exercises.length === 0 && (
          <div className="rounded-3xl bg-white p-6 text-center ring-1 ring-brand-100">
            <p className="font-bold">{hasFilters ? 'No hay ejercicios con esos filtros' : 'Todavía no hay ejercicios'}</p>
          </div>
        )}

        {result.exercises.length > 0 && (
          <>
            <p className="mb-2 text-sm text-slate-500">
              {result.exercises.length} {result.exercises.length === 1 ? 'ejercicio' : 'ejercicios'}
            </p>
            <ul className={`grid gap-3 transition sm:grid-cols-2 ${isLoading ? 'opacity-50' : ''}`}>
              {result.exercises.map((exercise) => (
                <li key={exercise.id} className="rounded-3xl bg-white p-4 ring-1 ring-brand-100">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-bold">{exercise.name}</p>
                      <p className="text-sm text-slate-500">
                        {exercise.groupName}
                        {exercise.equipmentName && ` · ${exercise.equipmentName}`}
                      </p>
                    </div>
                    {exercise.isOwn && (
                      <button
                        type="button"
                        onClick={() => setDialog({ type: 'delete', exercise })}
                        aria-label={`Eliminar ${exercise.name}`}
                        className="-m-1 flex size-11 shrink-0 items-center justify-center rounded-full text-red-700 active:scale-95"
                      >
                        <Trash2 size={18} aria-hidden="true" />
                      </button>
                    )}
                  </div>
                  {exercise.isOwn && (
                    <span className="mt-2 inline-block rounded-full bg-brand-100 px-2.5 py-0.5 text-xs font-bold text-brand-700">De tu gimnasio</span>
                  )}
                  {exercise.technicalNote && <p className="mt-2 text-sm text-slate-600">{exercise.technicalNote}</p>}
                  {exercise.videoUrl && (
                    <a
                      href={exercise.videoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex min-h-10 items-center gap-1.5 text-sm font-bold text-brand-700"
                    >
                      <ExternalLink size={16} aria-hidden="true" />
                      Ver video
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      {dialog?.type === 'create' && (
        <ExerciseDialog groups={catalogs.groups} equipment={catalogs.equipment} onClose={() => setDialog(null)} onDone={handleDone} />
      )}
      {dialog?.type === 'delete' && <DeleteExerciseDialog exercise={dialog.exercise} onClose={() => setDialog(null)} onDone={handleDone} />}
    </div>
  )
}

export default Ejercicios
