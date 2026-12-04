import { useCallback } from 'react'
import { useSearchParams } from 'react-router'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useAuth } from '../../../../hooks/useAuth'
import { useAsync } from '../../../../hooks/useAsync'
import { getAttendance } from '../../../../services/attendance'
import { formatMonthTitle, isValidMonthKey, shiftMonth } from '../../../../lib/calendar'
import { formatDate } from '../../../../lib/dates'
import AttendanceCalendar from '../../../../components/AttendanceCalendar'
import PageHeader from '../../../../components/PageHeader'
import Skeleton from '../../../../components/Skeleton'
import ErrorState from '../../../../components/ErrorState'
import EmptyCard from '../../../../components/EmptyCard'

function StatTile({ value, label }) {
  return (
    <div className="rounded-2xl bg-white p-3 text-center ring-1 ring-brand-100">
      <p className="text-2xl font-extrabold text-brand-700">{value}</p>
      <p className="text-xs font-semibold text-slate-500">{label}</p>
    </div>
  )
}

function WeekProgress({ visits, goal }) {
  const percent = Math.min(100, Math.round((visits / goal) * 100))
  const done = visits >= goal

  return (
    <section className="mt-5 rounded-2xl bg-white p-4 ring-1 ring-brand-100">
      <div className="flex items-center justify-between gap-3 text-sm">
        <p className="font-bold">Esta semana</p>
        <p className={`font-semibold ${done ? 'text-emerald-700' : 'text-slate-500'}`}>
          {visits} de {goal} visitas
        </p>
      </div>

      <div
        role="progressbar"
        aria-label="Visitas de esta semana"
        aria-valuemin={0}
        aria-valuemax={goal}
        aria-valuenow={Math.min(visits, goal)}
        aria-valuetext={`${visits} de ${goal} visitas`}
        className="mt-2 h-3 overflow-hidden rounded-full bg-brand-50"
      >
        {/* El ancho es dinámico: va en style porque Tailwind genera clases en tiempo de build */}
        <div
          className={`h-full rounded-full transition-all ${done ? 'bg-emerald-500' : 'bg-brand-600'}`}
          style={{ width: `${percent}%` }}
        />
      </div>

      {done && (
        <p className="mt-2 text-sm font-semibold text-emerald-700">¡Meta de la semana cumplida!</p>
      )}
    </section>
  )
}

function Asistencias() {
  const { user } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()

  // El mes viene de la URL (?mes=2026-11): NO es confiable. Si no tiene forma de mes, se ignora y se pide el actual.
  const monthParam = searchParams.get('mes')
  const requestedMonth = isValidMonthKey(monthParam) ? monthParam : null

  const fetchAttendance = useCallback(() => getAttendance(user.id, requestedMonth), [user.id, requestedMonth])
  const { data: attendance, error, isLoading, isRefreshing, reload } = useAsync(fetchAttendance)

  function handleChangeMonth(delta) {
    const target = shiftMonth(attendance.month, delta)
    const next = new URLSearchParams(searchParams)

    // El mes actual es el valor por defecto: no hace falta ensuciar la URL
    if (target === attendance.currentMonth) {
      next.delete('mes')
    } else {
      next.set('mes', target)
    }

    setSearchParams(next, { replace: true })
  }

  return (
    <>
      <PageHeader title="Asistencias" />

      <div className="mt-5">
        {isLoading && (
          <div className="space-y-3">
            <Skeleton className="h-20 rounded-2xl" />
            <Skeleton className="h-80 rounded-3xl" />
          </div>
        )}

        {!isLoading && error && <ErrorState message={error} onRetry={reload} />}

        {!isLoading && !error && attendance && attendance.stats.totalVisits === 0 && (
          <EmptyCard message="Aún no registras visitas. Cuando entres al gimnasio, aparecerán aquí." />
        )}

        {!isLoading && !error && attendance && attendance.stats.totalVisits > 0 && (
          <div className={isRefreshing ? 'opacity-60 transition-opacity' : 'transition-opacity'}>
            <div className="grid grid-cols-3 gap-3">
              <StatTile value={attendance.stats.visitsInMonth} label="Visitas del mes" />
              <StatTile value={attendance.stats.streakWeeks} label="Semanas de racha" />
              <StatTile value={attendance.stats.totalVisits} label="Visitas totales" />
            </div>

            <WeekProgress visits={attendance.week.visits} goal={attendance.week.goal} />

            <section className="mt-5 rounded-3xl bg-white p-5 ring-1 ring-brand-100">
              <div className="mb-4 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => handleChangeMonth(-1)}
                  disabled={attendance.month <= attendance.firstMonth}
                  aria-label="Mes anterior"
                  className="flex size-11 items-center justify-center rounded-full bg-brand-50 text-brand-700 transition active:scale-95 disabled:opacity-40"
                >
                  <ChevronLeft size={22} aria-hidden="true" />
                </button>
                <h2 aria-live="polite" className="text-lg font-extrabold">
                  {formatMonthTitle(attendance.month)}
                </h2>
                <button
                  type="button"
                  onClick={() => handleChangeMonth(1)}
                  disabled={attendance.month >= attendance.currentMonth}
                  aria-label="Mes siguiente"
                  className="flex size-11 items-center justify-center rounded-full bg-brand-50 text-brand-700 transition active:scale-95 disabled:opacity-40"
                >
                  <ChevronRight size={22} aria-hidden="true" />
                </button>
              </div>

              <AttendanceCalendar
                month={attendance.month}
                visitDates={attendance.visits.map((visit) => visit.date)}
                today={attendance.today}
              />
            </section>

            <section className="mt-5">
              <h2 className="mb-3 text-lg font-extrabold">Visitas del mes</h2>
              {attendance.visits.length === 0 ? (
                <EmptyCard message="No hay visitas en este mes." />
              ) : (
                <ul className="space-y-2">
                  {[...attendance.visits].reverse().map((visit) => (
                    <li key={visit.id} className="flex justify-between gap-3 rounded-2xl bg-white px-4 py-3 text-sm ring-1 ring-brand-100">
                      <span className="font-semibold">{formatDate(visit.date)}</span>
                      <span className="text-slate-500">{visit.time}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        )}
      </div>
    </>
  )
}

export default Asistencias
