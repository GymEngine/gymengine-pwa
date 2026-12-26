import { CircleCheck, UserPlus, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { formatDate } from '../../lib/dates'
import { listRoutines } from '../../services/training'
import AssignRoutineDialog from './AssignRoutineDialog'

// Sección "Rutina" de la ficha: lo que ya tiene asignado el socio + botón para asignarle una plantilla
function MemberRoutines({ member }) {
  const [reloadKey, setReloadKey] = useState(0)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [notice, setNotice] = useState('')
  const [result, setResult] = useState({ key: null, routines: [], error: '' })
  const requestKey = `${member.id}|${reloadKey}`
  const isLoading = result.key !== requestKey

  useEffect(() => {
    let ignore = false

    listRoutines({ memberId: member.id })
      .then((routines) => {
        if (!ignore) setResult({ key: requestKey, routines, error: '' })
      })
      .catch((error) => {
        if (!ignore) setResult({ key: requestKey, routines: [], error: error.message })
      })

    return () => {
      ignore = true
    }
  }, [member.id, requestKey])

  return (
    <>
      {notice && (
        <div role="status" className="mb-3 flex items-start gap-3 rounded-2xl bg-emerald-50 p-3 text-sm text-emerald-900 ring-1 ring-emerald-200">
          <CircleCheck size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
          <p className="flex-1">{notice}</p>
          <button type="button" onClick={() => setNotice('')} aria-label="Cerrar aviso" className="-m-2 flex size-10 items-center justify-center">
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      )}

      {isLoading && <p className="text-sm text-slate-500">Cargando rutinas…</p>}
      {!isLoading && result.error && <p className="text-sm font-medium text-red-600">{result.error}</p>}
      {!isLoading && !result.error && result.routines.length === 0 && <p className="text-slate-500">Todavía no tiene una rutina asignada.</p>}

      {!isLoading && result.routines.length > 0 && (
        <ul className="divide-y divide-brand-100">
          {result.routines.map((routine) => (
            <li key={routine.id}>
              <Link to={`/coach/rutinas/${routine.id}`} className="flex min-h-14 items-center justify-between gap-3 py-2">
                <span className="min-w-0">
                  <span className="block truncate font-bold">{routine.name}</span>
                  <span className="text-xs text-slate-500">
                    {routine.dayCount} {routine.dayCount === 1 ? 'día' : 'días'}
                    {routine.startsAt && ` · desde ${formatDate(routine.startsAt)}`}
                  </span>
                </span>
                <span className="shrink-0 text-sm font-bold text-brand-700">Ver</span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <button
        type="button"
        onClick={() => setIsDialogOpen(true)}
        className="mt-3 flex min-h-11 items-center gap-2 rounded-full bg-brand-600 px-5 text-sm font-bold text-white transition active:scale-95"
      >
        <UserPlus size={18} aria-hidden="true" />
        Asignar plantilla
      </button>

      {isDialogOpen && (
        <AssignRoutineDialog
          member={{ id: member.id, fullName: member.fullName }}
          onClose={() => setIsDialogOpen(false)}
          onDone={(message) => {
            setIsDialogOpen(false)
            setNotice(message)
            setReloadKey((current) => current + 1)
          }}
        />
      )}
    </>
  )
}

export default MemberRoutines
