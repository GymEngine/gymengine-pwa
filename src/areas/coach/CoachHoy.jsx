import { LoaderCircle } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import ErrorState from '../../components/ErrorState'
import { formatLongDate } from '../../lib/dates'
import { membershipStatus } from '../../lib/membership'
import { getAttendance, listCoachMembers } from '../../services/coach'
import { describeVisit } from './format'

function StatCard({ label, value, hint }) {
  return (
    <div className="rounded-2xl bg-white p-3 ring-1 ring-brand-100">
      <p className="text-xs font-semibold text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-extrabold">{value}</p>
      <p className="text-xs text-slate-500">{hint}</p>
    </div>
  )
}

function FilterChip({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`min-h-10 rounded-full px-4 text-sm font-bold ring-1 transition active:scale-95 ${
        active ? 'bg-brand-600 text-white ring-brand-600' : 'bg-white text-slate-600 ring-brand-100'
      }`}
    >
      {children}
    </button>
  )
}

function CoachHoy() {
  const [onlyMine, setOnlyMine] = useState(false)
  const [retryKey, setRetryKey] = useState(0)
  const [result, setResult] = useState({ key: null, members: [], attendance: null, error: '' })
  const isLoading = result.key !== retryKey

  useEffect(() => {
    let ignore = false

    Promise.all([listCoachMembers(), getAttendance()])
      .then(([members, attendance]) => {
        if (!ignore) setResult({ key: retryKey, members, attendance, error: '' })
      })
      .catch((error) => {
        if (!ignore) setResult({ key: retryKey, members: [], attendance: null, error: error.message })
      })

    return () => {
      ignore = true
    }
  }, [retryKey])

  const { members, attendance } = result
  const today = formatLongDate()

  // Todo lo siguiente se CALCULA a partir de lo que llegó: no hace falta guardarlo en estado
  const mineToday = attendance ? attendance.items.filter((item) => item.isMine) : []
  const needsFollowUp = members.filter((member) => ['EXPIRING', 'EXPIRED'].includes(membershipStatus(member).key))
  const visibleVisits = attendance ? (onlyMine ? mineToday : attendance.items) : []

  return (
    <div>
      <h1 className="text-2xl font-extrabold">Hoy</h1>
      <p className="mt-1 text-slate-500 first-letter:uppercase">{today}</p>

      {result.error && !isLoading && (
        <div className="mt-6">
          <ErrorState message={result.error} onRetry={() => setRetryKey((current) => current + 1)} />
        </div>
      )}

      {isLoading && !attendance && (
        <p role="status" className="mt-10 flex items-center justify-center gap-2 text-slate-500">
          <LoaderCircle size={20} className="animate-spin" aria-hidden="true" />
          Cargando…
        </p>
      )}

      {attendance && (
        <>
          <section aria-label="Resumen" className="mt-5 grid grid-cols-3 gap-2">
            <StatCard label="Mis socios" value={members.length} hint="asignados" />
            <StatCard label="Vinieron hoy" value={mineToday.length} hint={`de ${members.length} socios`} />
            <StatCard label="Por renovar" value={needsFollowUp.length} hint="vencen pronto" />
          </section>

          {needsFollowUp.length > 0 && (
            <section aria-labelledby="follow-up-title" className="mt-6">
              <h2 id="follow-up-title" className="text-lg font-extrabold">
                Para dar seguimiento
              </h2>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {needsFollowUp.map((member) => {
                  const status = membershipStatus(member)
                  return (
                    <li key={member.id}>
                      <Link
                        to={`/coach/socios/${member.id}`}
                        className="flex min-h-14 items-center justify-between gap-3 rounded-2xl bg-white p-4 ring-1 ring-brand-100 transition active:scale-[0.98]"
                      >
                        <span className="min-w-0">
                          <span className="block truncate font-bold">{member.fullName}</span>
                          <span className="text-xs text-slate-500">Última visita: {describeVisit(member.lastVisit)}</span>
                        </span>
                        <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${status.className}`}>{status.label}</span>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </section>
          )}

          <section aria-labelledby="attendance-title" className="mt-6" aria-live="polite">
            <div className="flex items-baseline justify-between gap-3">
              <h2 id="attendance-title" className="text-lg font-extrabold">
                Asistencia de hoy
              </h2>
              <p className="text-sm text-slate-500">{attendance.total} en el gimnasio</p>
            </div>

            <div className="mt-3 flex gap-2">
              <FilterChip active={!onlyMine} onClick={() => setOnlyMine(false)}>
                Todos ({attendance.items.length})
              </FilterChip>
              <FilterChip active={onlyMine} onClick={() => setOnlyMine(true)}>
                Mis socios ({mineToday.length})
              </FilterChip>
            </div>

            {visibleVisits.length === 0 ? (
              <div className="mt-3 rounded-3xl bg-white p-6 text-center ring-1 ring-brand-100">
                <p className="font-bold">{onlyMine ? 'Ninguno de tus socios ha venido todavía' : 'Aún no ha venido nadie'}</p>
              </div>
            ) : (
              <ul className="mt-3 divide-y divide-brand-100 rounded-3xl bg-white ring-1 ring-brand-100">
                {visibleVisits.map((visit) => (
                  <li key={`${visit.memberId}-${visit.time}`} className="flex items-center justify-between gap-3 px-5 py-4">
                    <div className="min-w-0">
                      {visit.isMine ? (
                        <Link to={`/coach/socios/${visit.memberId}`} className="block truncate font-bold text-brand-700">
                          {visit.fullName}
                        </Link>
                      ) : (
                        <p className="truncate font-bold">{visit.fullName}</p>
                      )}
                      {visit.isMine && <p className="text-xs font-semibold text-emerald-700">Tu socio</p>}
                    </div>
                    <p className="shrink-0 font-mono text-sm text-slate-600">{visit.time}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  )
}

export default CoachHoy
