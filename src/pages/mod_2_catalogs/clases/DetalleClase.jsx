import { useCallback, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { useAuth } from '../../../hooks/useAuth'
import { useAsync } from '../../../hooks/useAsync'
import { useReservations } from '../../../hooks/useReservations'
import {
  ReservationError,
  cancelReservation,
  getSession,
  joinWaitlist,
  reserveSession,
} from '../../../services/classes'
import { formatLongDate, formatTime } from '../../../lib/dates'
import Skeleton from '../../../components/Skeleton'
import ErrorState from '../../../components/ErrorState'
import AvailabilityBadge from '../../../components/AvailabilityBadge'
import ReservationSheet from '../../../components/ReservationSheet'

const SHEET_CODES = [
  'NO_MEMBERSHIP',
  'MEMBERSHIP_EXPIRED',
  'TOO_LATE',
  'CLASS_STARTED',
  'FULL',
  'TIME_CONFLICT',
  'WEEKLY_LIMIT',
]

function DetalleClase() {
  const { sesionId } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()

  const fetchSession = useCallback(() => getSession(user.id, sesionId), [user.id, sesionId])
  const { data: session, error, errorCode, isLoading, isRefreshing, reload } = useAsync(fetchSession)
  const { reload: reloadReservations } = useReservations()

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [sheetError, setSheetError] = useState(null)
  const [actionError, setActionError] = useState('')

  async function runAction(action) {
    setIsSubmitting(true)
    setActionError('')

    try {
      await action(user.id, sesionId)
    } catch (err) {
      if (err instanceof ReservationError && SHEET_CODES.includes(err.code)) {
        setSheetError(err)
      } else {
        setActionError(err.message)
      }
    } finally {
      reload()
      reloadReservations()
      setIsSubmitting(false)
    }
  }

  const backButton = (
    <button type="button" onClick={() => navigate(-1)} className="text-sm font-semibold text-brand-700">
      ← Volver
    </button>
  )

  if (isLoading) {
    return (
      <>
        {backButton}
        <Skeleton className="mt-6 h-64 rounded-3xl" />
      </>
    )
  }

  if (error) {
    return (
      <>
        {backButton}
        <div className="mt-6">
          <ErrorState message={error} onRetry={errorCode === 'NOT_FOUND' ? undefined : reload} />
          <Link to="/clases" className="mt-4 block text-center text-sm font-bold text-brand-700">
            Ver todas las clases
          </Link>
        </div>
      </>
    )
  }

  let button = (
    <button
      type="button"
      onClick={() => runAction(reserveSession)}
      className="w-full rounded-full bg-brand-600 px-6 py-4 font-bold text-white transition active:scale-95 disabled:opacity-60"
    >
      Reservar clase
    </button>
  )

  if (session.hasStarted) {
    button = (
      <p className="rounded-full bg-slate-100 px-6 py-4 text-center font-bold text-slate-500">
        Esta clase ya pasó
      </p>
    )
  } else if (session.status === 'reserved') {
    button = (
      <button
        type="button"
        onClick={() => runAction(cancelReservation)}
        className="w-full rounded-full bg-white px-6 py-4 font-bold text-red-600 ring-1 ring-red-100 transition active:scale-95 disabled:opacity-60"
      >
        Cancelar reserva
      </button>
    )
  } else if (session.status === 'waitlist') {
    button = (
      <button
        type="button"
        onClick={() => runAction(cancelReservation)}
        className="w-full rounded-full bg-white px-6 py-4 font-bold text-amber-700 ring-1 ring-amber-100 transition active:scale-95 disabled:opacity-60"
      >
        Salir de la lista de espera
      </button>
    )
  } else if (session.isFull) {
    button = (
      <button
        type="button"
        onClick={() => runAction(joinWaitlist)}
        className="w-full rounded-full bg-accent-400 px-6 py-4 font-bold text-slate-900 transition active:scale-95 disabled:opacity-60"
      >
        Unirme a la lista de espera
      </button>
    )
  }

  const details = [
    ['Fecha', formatLongDate(new Date(session.startsAt))],
    ['Hora', `${formatTime(session.startsAt)} · ${session.durationMin} min`],
    ['Instructor', session.instructor],
    ['Cupos', `${session.spotsLeft} de ${session.capacity} disponibles`],
  ]

  return (
    <div className={isRefreshing ? 'opacity-60 transition-opacity' : 'transition-opacity'}>
      {backButton}

      <div className="mt-6 flex items-start justify-between gap-3">
        <h1 className="text-2xl font-extrabold">{session.name}</h1>
        <AvailabilityBadge
          status={session.status}
          isFull={session.isFull}
          spotsLeft={session.spotsLeft}
          hasStarted={session.hasStarted}
        />
      </div>

      {session.status === 'waitlist' && (
        <p role="status" className="mt-3 rounded-2xl bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-800">
          Estás en la lista de espera. Te avisaremos si se libera un cupo.
        </p>
      )}

      <dl className="mt-6 divide-y divide-brand-100 rounded-3xl bg-white px-5 ring-1 ring-brand-100">
        {details.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 py-3">
            <dt className="text-slate-500">{label}</dt>
            <dd className="text-right font-semibold first-letter:uppercase">{value}</dd>
          </div>
        ))}
      </dl>

      <p className="mt-6 text-slate-600">{session.description}</p>

      <div className="mt-8">
        <fieldset disabled={isSubmitting}>{button}</fieldset>
        {isSubmitting && <p className="mt-3 text-center text-sm text-slate-500">Procesando…</p>}
        {actionError && (
          <p role="alert" className="mt-3 rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {actionError}
          </p>
        )}
      </div>

      <ReservationSheet error={sheetError} onClose={() => setSheetError(null)} />
    </div>
  )
}

export default DetalleClase