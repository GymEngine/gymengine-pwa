import { ChevronRight, LoaderCircle, Search } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import ErrorState from '../../components/ErrorState'
import { membershipStatus } from '../../lib/membership'
import { listCoachMembers } from '../../services/coach'
import { describeVisit } from './format'

const SEARCH_DELAY_MS = 300

function CoachSocios() {
  const [query, setQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [retryKey, setRetryKey] = useState(0)
  const [result, setResult] = useState({ key: null, members: [], error: '' })

  // Espera a que dejes de escribir antes de pedir datos
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query), SEARCH_DELAY_MS)
    return () => clearTimeout(timer)
  }, [query])

  const requestKey = `${debouncedQuery}|${retryKey}`
  const isLoading = result.key !== requestKey

  useEffect(() => {
    let ignore = false

    listCoachMembers(debouncedQuery)
      .then((members) => {
        if (!ignore) setResult({ key: requestKey, members, error: '' })
      })
      .catch((error) => {
        if (!ignore) setResult({ key: requestKey, members: [], error: error.message })
      })

    return () => {
      ignore = true
    }
  }, [debouncedQuery, requestKey])

  const hasText = debouncedQuery.trim() !== ''

  return (
    <div>
      <h1 className="text-2xl font-extrabold">Mis socios</h1>
      <p className="mt-1 text-slate-500">Los socios que tienes asignados.</p>

      <div className="relative mt-4">
        <label htmlFor="coach-search" className="sr-only">
          Buscar entre mis socios por nombre o DNI
        </label>
        <Search size={20} aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-4 my-auto text-slate-400" />
        <input
          id="coach-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Buscar por nombre o DNI"
          autoComplete="off"
          className="w-full rounded-2xl bg-white py-3.5 pr-4 pl-12 text-base ring-1 ring-brand-100 outline-hidden transition placeholder:text-slate-400 focus:ring-2 focus:ring-brand-500"
        />
      </div>

      <div className="mt-5" aria-live="polite">
        {result.error && !isLoading && <ErrorState message={result.error} onRetry={() => setRetryKey((current) => current + 1)} />}

        {isLoading && result.members.length === 0 && (
          <p role="status" className="flex items-center justify-center gap-2 py-10 text-slate-500">
            <LoaderCircle size={20} className="animate-spin" aria-hidden="true" />
            Buscando…
          </p>
        )}

        {!result.error && !isLoading && result.members.length === 0 && (
          <div className="rounded-3xl bg-white p-6 text-center ring-1 ring-brand-100">
            <p className="font-bold">{hasText ? 'No encontramos a nadie con esa búsqueda' : 'Todavía no tienes socios asignados'}</p>
            {!hasText && <p className="mt-1 text-sm text-slate-500">Recepción o el dueño te asignarán socios.</p>}
          </div>
        )}

        {result.members.length > 0 && (
          <ul className={`grid gap-3 transition sm:grid-cols-2 ${isLoading ? 'opacity-50' : ''}`}>
            {result.members.map((member) => {
              const status = membershipStatus(member)
              return (
                <li key={member.id}>
                  <Link
                    to={`/coach/socios/${member.id}`}
                    className="flex min-h-20 items-center gap-3 rounded-3xl bg-white p-4 ring-1 ring-brand-100 transition active:scale-[0.98]"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-bold">{member.fullName}</span>
                      {member.goal && <span className="block truncate text-sm text-slate-500">{member.goal}</span>}
                      <span className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className={`rounded-full px-2.5 py-0.5 font-bold ${status.className}`}>{status.label}</span>
                        <span>
                          {describeVisit(member.lastVisit)} · {member.visitsLast7Days} {member.visitsLast7Days === 1 ? 'visita' : 'visitas'} en 7 días
                        </span>
                      </span>
                    </span>
                    <ChevronRight size={20} className="shrink-0 text-slate-400" aria-hidden="true" />
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}

export default CoachSocios
