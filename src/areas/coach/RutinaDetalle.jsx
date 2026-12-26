import { CircleCheck, ChevronLeft, LoaderCircle, Trash2, UserPlus, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import ErrorState from '../../components/ErrorState'
import { formatDate } from '../../lib/dates'
import { listCoachMembers } from '../../services/coach'
import { getRoutine } from '../../services/training'
import AssignRoutineDialog from './AssignRoutineDialog'
import DeleteRoutineDialog from './DeleteRoutineDialog'
import { describeSets, formatRest } from './format'

function RutinaDetalle() {
  const { routineId } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const [dialog, setDialog] = useState(null) // 'assign' | 'delete'
  const [notice, setNotice] = useState(location.state?.notice ?? '')
  const [result, setResult] = useState({ key: null, routine: null, members: [], error: '', code: '' })

  useEffect(() => {
    let ignore = false

    Promise.all([getRoutine(routineId), listCoachMembers()])
      .then(([routine, members]) => {
        if (!ignore) setResult({ key: routineId, routine, members, error: '', code: '' })
      })
      .catch((error) => {
        if (!ignore) setResult({ key: routineId, routine: null, members: [], error: error.message, code: error.code })
      })

    return () => {
      ignore = true
    }
  }, [routineId])

  const isLoading = result.key !== routineId
  const { routine, members } = result
  const owner = routine?.memberId ? members.find((member) => String(member.id) === String(routine.memberId)) : null

  function handleDeleted(message) {
    // Volvemos a la lista llevando el aviso
    navigate('/coach/rutinas', { state: { notice: message } })
  }

  return (
    <div>
      <Link to="/coach/rutinas" className="-ml-2 inline-flex min-h-11 items-center gap-1 rounded-full px-2 text-sm font-bold text-brand-700">
        <ChevronLeft size={18} aria-hidden="true" />
        Rutinas
      </Link>

      {isLoading && (
        <p role="status" className="mt-10 flex items-center justify-center gap-2 text-slate-500">
          <LoaderCircle size={20} className="animate-spin" aria-hidden="true" />
          Cargando…
        </p>
      )}

      {!isLoading && !routine && result.code === 'NOT_FOUND' && (
        <div className="mt-4 rounded-3xl bg-white p-6 text-center ring-1 ring-brand-100">
          <p className="font-bold">No encontramos esta rutina</p>
          <p className="mt-1 text-sm text-slate-500">Puede que ya la hayan eliminado.</p>
        </div>
      )}

      {!isLoading && !routine && result.error && result.code !== 'NOT_FOUND' && (
        <div className="mt-4">
          <ErrorState message={result.error} onRetry={() => window.location.reload()} />
        </div>
      )}

      {routine && (
        <>
          <h1 className="mt-2 text-2xl font-extrabold">{routine.name}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-slate-500">
            <span
              className={`rounded-full px-3 py-1 text-xs font-bold ${routine.isTemplate ? 'bg-brand-100 text-brand-700' : 'bg-emerald-100 text-emerald-800'}`}
            >
              {routine.isTemplate ? 'Plantilla' : `Para ${owner ? owner.fullName : 'un socio'}`}
            </span>
            <span>
              {routine.dayCount} {routine.dayCount === 1 ? 'día' : 'días'}
              {routine.startsAt && ` · desde ${formatDate(routine.startsAt)}`}
              {routine.endsAt && ` hasta ${formatDate(routine.endsAt)}`}
            </span>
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

          <div className="mt-4 flex flex-wrap gap-2">
            {routine.isTemplate && (
              <button
                type="button"
                onClick={() => setDialog('assign')}
                className="flex min-h-11 items-center gap-2 rounded-full bg-brand-600 px-5 text-sm font-bold text-white transition active:scale-95"
              >
                <UserPlus size={18} aria-hidden="true" />
                Asignar a un socio
              </button>
            )}
            <button
              type="button"
              onClick={() => setDialog('delete')}
              className="flex min-h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-bold text-red-700 ring-1 ring-red-200 transition active:scale-95"
            >
              <Trash2 size={18} aria-hidden="true" />
              Eliminar
            </button>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {routine.days.map((day, index) => (
              <section key={day.id} aria-label={day.name} className="rounded-3xl bg-white p-5 ring-1 ring-brand-100">
                <h2 className="text-lg font-extrabold">
                  {index + 1}. {day.name}
                </h2>
                {day.weekday && <p className="text-sm text-slate-500">{day.weekday}</p>}
                <ol className="mt-3 divide-y divide-brand-100">
                  {day.exercises.map((row) => (
                    <li key={row.id} className="py-3">
                      <p className="font-bold">{row.name}</p>
                      <p className="text-sm text-slate-600">
                        {describeSets(row)} · descanso {formatRest(row.restSeconds)}
                      </p>
                      {row.note && <p className="mt-1 text-sm text-slate-500">“{row.note}”</p>}
                    </li>
                  ))}
                </ol>
              </section>
            ))}
          </div>

          {dialog === 'assign' && (
            <AssignRoutineDialog
              template={{ id: routine.id, name: routine.name }}
              onClose={() => setDialog(null)}
              onDone={(message) => {
                setDialog(null)
                setNotice(message)
              }}
            />
          )}
          {dialog === 'delete' && <DeleteRoutineDialog routine={routine} onClose={() => setDialog(null)} onDone={handleDeleted} />}
        </>
      )}
    </div>
  )
}

export default RutinaDetalle
