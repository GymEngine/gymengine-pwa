import { useCallback, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAuth } from '../../../hooks/useAuth'
import { useAsync } from '../../../hooks/useAsync'
import { ReservationError, cancelReservation, getMyReservations } from '../../../services/classes'
import { formatDayAndTime } from '../../../lib/dates'
import Skeleton from '../../../components/Skeleton'
import ErrorState from '../../../components/ErrorState'
import EmptyCard from '../../../components/EmptyCard'
import AvailabilityBadge from '../../../components/AvailabilityBadge'
import BottomSheet from '../../../components/BottomSheet'
import ReservationSheet from '../../../components/ReservationSheet'

const tabs = [
  { key: 'upcoming', label: 'Próximas' },
  { key: 'history', label: 'Historial' },
]

function MisReservas() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [tab, setTab] = useState('upcoming')
  const [cancellingId, setCancellingId] = useState(null)
  const [sheetError, setSheetError] = useState(null)
  const [sessionToCancel, setSessionToCancel] = useState(null)

  const fetchReservations = useCallback(() => getMyReservations(user.id), [user.id])
  const { data, error, isLoading, isRefreshing, reload } = useAsync(fetchReservations)

  async function handleCancel(id) {
    setCancellingId(id)

    try {
      await cancelReservation(user.id, id)
    } catch (err) {
      setSheetError(err instanceof ReservationError ? err : new ReservationError('UNKNOWN', err.message))
    } finally {
      reload()
      setCancellingId(null)
    }
  }

  function handleConfirmCancel() {
    if (!sessionToCancel) return
    const id = sessionToCancel.id
    setSessionToCancel(null)
    handleCancel(id)
  }

  const list = data?.[tab] ?? []
  const isWaitlist = sessionToCancel?.status === 'waitlist'
  const confirmTitle = sessionToCancel
    ? isWaitlist
      ? `¿Salir de la lista de espera de ${sessionToCancel.name}?`
      : `¿Cancelar tu reserva de ${sessionToCancel.name}?`
    : ''

  return (
    <>
      <button type="button" onClick={() => navigate('/clases')} className="text-sm font-semibold text-brand-700">
        ← Clases
      </button>
      <h1 className="mt-6 text-2xl font-extrabold">Mis reservas</h1>

      <div role="tablist" className="mt-5 flex rounded-full bg-white p-1 ring-1 ring-brand-100">
        {tabs.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={`flex-1 rounded-full py-2 text-sm font-bold transition ${
              tab === key ? 'bg-brand-600 text-white' : 'text-slate-500'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className={`mt-6 ${isRefreshing ? 'opacity-60 transition-opacity' : 'transition-opacity'}`}>
        {isLoading && (
          <div className="space-y-3">
            <Skeleton className="h-24 rounded-3xl" />
            <Skeleton className="h-24 rounded-3xl" />
          </div>
        )}

        {!isLoading && error && <ErrorState message={error} onRetry={reload} />}

        {!isLoading && !error && list.length === 0 && (
          <EmptyCard
            message={tab === 'upcoming' ? 'No tienes reservas próximas' : 'Aún no tienes clases en tu historial'}
            actionLabel={tab === 'upcoming' ? 'Reservar una clase' : undefined}
            to={tab === 'upcoming' ? '/clases' : undefined}
          />
        )}

        {!isLoading && !error && list.length > 0 && (
          <ul className="space-y-3">
            {list.map((session) => (
              <li key={session.id} className="rounded-3xl bg-white p-4 ring-1 ring-brand-100">
                <Link to={`/clases/${session.id}`} className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-bold">{session.name}</p>
                    <p className="truncate text-sm text-slate-500">con {session.instructor}</p>
                    <p className="text-sm font-semibold text-brand-700 first-letter:uppercase">
                      {formatDayAndTime(session.startsAt)}
                    </p>
                  </div>
                  <AvailabilityBadge
                    status={session.status}
                    isFull={session.isFull}
                    spotsLeft={session.spotsLeft}
                    hasStarted={session.hasStarted}
                  />
                </Link>

                {tab === 'upcoming' && (
                  <button
                    type="button"
                    onClick={() => setSessionToCancel(session)}
                    disabled={cancellingId === session.id}
                    className="mt-3 w-full rounded-full bg-red-50 py-2 text-sm font-bold text-red-600 transition active:scale-95 disabled:opacity-60"
                  >
                    {cancellingId === session.id ? 'Cancelando…' : 'Cancelar reserva'}
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      <ReservationSheet error={sheetError} onClose={() => setSheetError(null)} />

      <BottomSheet
        open={sessionToCancel !== null}
        onClose={() => setSessionToCancel(null)}
        title={confirmTitle}
      >
        {sessionToCancel && (
          <p className="mt-2 text-slate-500 first-letter:uppercase">
            {formatDayAndTime(sessionToCancel.startsAt)} · con {sessionToCancel.instructor}
          </p>
        )}

        <div className="mt-6 space-y-3">
          <button
            type="button"
            onClick={handleConfirmCancel}
            className="w-full rounded-full bg-red-600 px-6 py-4 font-bold text-white transition active:scale-95"
          >
            {isWaitlist ? 'Sí, salir' : 'Sí, cancelar'}
          </button>
          <button
            type="button"
            onClick={() => setSessionToCancel(null)}
            className="w-full rounded-full bg-brand-50 px-6 py-4 font-bold text-brand-700 transition active:scale-95"
          >
            Mantener
          </button>
        </div>
      </BottomSheet>
    </>
  )
}

export default MisReservas