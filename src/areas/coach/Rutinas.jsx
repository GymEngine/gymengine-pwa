import { CircleCheck, ChevronRight, LoaderCircle, Plus, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'
import ErrorState from '../../components/ErrorState'
import { formatDate } from '../../lib/dates'
import { listCoachMembers } from '../../services/coach'
import { listRoutines } from '../../services/training'

const FILTERS = [
  { key: 'templates', label: 'Plantillas' },
  { key: 'assigned', label: 'Asignadas' },
  { key: 'all', label: 'Todas' },
]

function Rutinas() {
  const location = useLocation()
  const [filter, setFilter] = useState('templates')
  // Si llegamos desde otra pantalla con un aviso (p. ej. "Rutina eliminada."), se muestra una vez
  const [notice, setNotice] = useState(location.state?.notice ?? '')
  const [retryKey, setRetryKey] = useState(0)
  const [result, setResult] = useState({ key: null, routines: [], members: [], error: '' })
  const isLoading = result.key !== retryKey

  useEffect(() => {
    let ignore = false

    Promise.all([listRoutines(), listCoachMembers()])
      .then(([routines, members]) => {
        if (!ignore) setResult({ key: retryKey, routines, members, error: '' })
      })
      .catch((error) => {
        if (!ignore) setResult({ key: retryKey, routines: [], members: [], error: error.message })
      })

    return () => {
      ignore = true
    }
  }, [retryKey])

  const { routines, members } = result
  const memberName = (id) => members.find((member) => String(member.id) === String(id))?.fullName ?? 'un socio'

  // Los filtros se calculan sobre la lista que ya llegó
  const counts = {
    templates: routines.filter((routine) => routine.isTemplate).length,
    assigned: routines.filter((routine) => !routine.isTemplate).length,
    all: routines.length,
  }
  const visible = routines.filter((routine) => filter === 'all' || (filter === 'templates' ? routine.isTemplate : !routine.isTemplate))

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold">Rutinas</h1>
        <Link
          to="/coach/rutinas/nueva"
          className="flex min-h-11 items-center gap-2 rounded-full bg-brand-600 px-5 text-sm font-bold text-white transition active:scale-95"
        >
          <Plus size={18} aria-hidden="true" />
          Nueva
        </Link>
      </div>
      <p className="mt-1 text-slate-500">Plantillas reutilizables y rutinas asignadas a tus socios.</p>

      {notice && (
        <div role="status" className="mt-4 flex items-start gap-3 rounded-2xl bg-emerald-50 p-3 text-sm text-emerald-900 ring-1 ring-emerald-200">
          <CircleCheck size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
          <p className="flex-1">{notice}</p>
          <button type="button" onClick={() => setNotice('')} aria-label="Cerrar aviso" className="-m-2 flex size-10 items-center justify-center">
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      )}

      <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
        {FILTERS.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            aria-pressed={filter === key}
            className={`min-h-10 shrink-0 rounded-full px-4 text-sm font-bold ring-1 transition active:scale-95 ${
              filter === key ? 'bg-brand-600 text-white ring-brand-600' : 'bg-white text-slate-600 ring-brand-100'
            }`}
          >
            {label} ({counts[key]})
          </button>
        ))}
      </div>

      <div className="mt-4" aria-live="polite">
        {result.error && !isLoading && <ErrorState message={result.error} onRetry={() => setRetryKey((current) => current + 1)} />}

        {isLoading && (
          <p role="status" className="flex items-center justify-center gap-2 py-10 text-slate-500">
            <LoaderCircle size={20} className="animate-spin" aria-hidden="true" />
            Cargando…
          </p>
        )}

        {!isLoading && !result.error && visible.length === 0 && (
          <div className="rounded-3xl bg-white p-6 text-center ring-1 ring-brand-100">
            <p className="font-bold">{filter === 'assigned' ? 'Aún no has asignado rutinas' : 'Aún no hay rutinas aquí'}</p>
            <p className="mt-1 text-sm text-slate-500">Crea una con el botón "Nueva".</p>
          </div>
        )}

        {!isLoading && visible.length > 0 && (
          <ul className="grid gap-3 sm:grid-cols-2">
            {visible.map((routine) => (
              <li key={routine.id}>
                <Link
                  to={`/coach/rutinas/${routine.id}`}
                  className="flex min-h-20 items-center gap-3 rounded-3xl bg-white p-4 ring-1 ring-brand-100 transition active:scale-[0.98]"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-bold">{routine.name}</span>
                    <span className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-bold ${routine.isTemplate ? 'bg-brand-100 text-brand-700' : 'bg-emerald-100 text-emerald-800'}`}
                      >
                        {routine.isTemplate ? 'Plantilla' : memberName(routine.memberId)}
                      </span>
                      <span>
                        {routine.dayCount} {routine.dayCount === 1 ? 'día' : 'días'}
                        {routine.startsAt && ` · desde ${formatDate(routine.startsAt)}`}
                      </span>
                    </span>
                  </span>
                  <ChevronRight size={20} className="shrink-0 text-slate-400" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

export default Rutinas
