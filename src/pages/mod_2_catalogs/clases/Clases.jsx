import { useCallback } from 'react'
import { Link, useSearchParams } from 'react-router'
import { useAuth } from '../../../hooks/useAuth'
import { useAsync } from '../../../hooks/useAsync'
import { CLASS_TYPES, getSessions } from '../../../services/classes'
import { addDays, toISODate } from '../../../lib/dates'
import DayPicker from '../../../components/DayPicker'
import TypeFilter from '../../../components/TypeFilter'
import ClassCard from '../../../components/ClassCard'
import Skeleton from '../../../components/Skeleton'
import ErrorState from '../../../components/ErrorState'
import EmptyCard from '../../../components/EmptyCard'

function SessionsList({ userId, day, type }) {
  const fetchSessions = useCallback(() => getSessions(userId, day, type), [userId, day, type])
  const { data: sessions, error, isLoading, reload } = useAsync(fetchSessions)

  if (isLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-20 rounded-3xl" />
        <Skeleton className="h-20 rounded-3xl" />
        <Skeleton className="h-20 rounded-3xl" />
      </div>
    )
  }

  if (error) return <ErrorState message={error} onRetry={reload} />

  if (sessions.length === 0) {
    return <EmptyCard message="No hay clases para este día con ese filtro" />
  }

  return (
    <ul className="space-y-3">
      {sessions.map((session) => (
        <li key={session.id}>
          <ClassCard session={session} />
        </li>
      ))}
    </ul>
  )
}

function Clases() {
  const { user } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()

  const today = toISODate()
  const days = Array.from({ length: 7 }, (_, index) => addDays(today, index))

  const dayParam = searchParams.get('dia')
  const typeParam = searchParams.get('tipo')
  const selectedDay = days.includes(dayParam) ? dayParam : days[0]
  const selectedType = CLASS_TYPES.some((item) => item.key === typeParam) ? typeParam : 'todas'

  function updateParam(key, value, defaultValue) {
    const next = new URLSearchParams(searchParams)

    if (value === defaultValue) {
      next.delete(key)
    } else {
      next.set(key, value)
    }

    setSearchParams(next, { replace: true })
  }

  return (
    <>
      <header className="flex items-start justify-between gap-3">
        <h1 className="text-2xl font-extrabold">Clases</h1>
        <Link to="/clases/mis-reservas" className="rounded-full bg-white px-4 py-2 text-sm font-bold text-brand-700 ring-1 ring-brand-100">
          Mis reservas
        </Link>
      </header>

      <div className="mt-5 space-y-3">
        <DayPicker days={days} selected={selectedDay} onSelect={(day) => updateParam('dia', day, days[0])} />
        <TypeFilter selected={selectedType} onSelect={(type) => updateParam('tipo', type, 'todas')} />
      </div>

      <div className="mt-6">
        <SessionsList key={`${selectedDay}-${selectedType}`} userId={user.id} day={selectedDay} type={selectedType} />
      </div>
    </>
  )
}

export default Clases