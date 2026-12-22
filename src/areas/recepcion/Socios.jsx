import { LoaderCircle, Mail, Phone, Search, UserPlus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import ErrorState from '../../components/ErrorState'
import { daysUntil, formatDate } from '../../lib/dates'
import { searchMembers } from '../../services/reception'
import { membershipStatus } from './format'

const SEARCH_DELAY_MS = 300

function MemberCard({ member }) {
  const status = membershipStatus(member)

  return (
    <li className="rounded-3xl bg-white p-4 ring-1 ring-brand-100">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate font-bold">{member.fullName}</p>
          <p className="text-sm text-slate-500">
            {member.documentType} {member.documentNumber}
          </p>
        </div>
        <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${status.className}`}>{status.label}</span>
      </div>

      {member.expiresAt && (
        <p className="mt-2 text-sm text-slate-600">
          {member.isActive ? 'Vence' : 'Venció'} el {formatDate(member.expiresAt)}
          {!member.isActive && ` (hace ${Math.abs(daysUntil(member.expiresAt))} días)`}
        </p>
      )}

      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-500">
        {member.phone && (
          <a href={`tel:${member.phone}`} className="flex min-h-8 items-center gap-1.5">
            <Phone size={14} aria-hidden="true" />
            {member.phone}
          </a>
        )}
        {member.email && !member.email.endsWith('@sin-correo.local') && (
          <span className="flex min-h-8 min-w-0 items-center gap-1.5">
            <Mail size={14} aria-hidden="true" className="shrink-0" />
            <span className="truncate">{member.email}</span>
          </span>
        )}
      </div>
    </li>
  )
}

function Socios() {
  const [query, setQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [retryKey, setRetryKey] = useState(0)
  const [result, setResult] = useState({ key: null, members: [], error: '' })

  // Esperamos a que deje de escribir antes de preguntar al servidor
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query), SEARCH_DELAY_MS)
    return () => clearTimeout(timer)
  }, [query])

  // "key" identifica qué búsqueda produjo el resultado guardado: si no coincide con la actual, estamos cargando
  const requestKey = `${debouncedQuery}|${retryKey}`
  const isLoading = result.key !== requestKey

  useEffect(() => {
    let ignore = false // si el usuario ya escribió otra cosa, se descarta esta respuesta tardía

    searchMembers(debouncedQuery)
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
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold">Socios</h1>
        <Link
          to="/recepcion/socios/nuevo"
          className="flex min-h-11 items-center gap-2 rounded-full bg-brand-600 px-5 text-sm font-bold text-white transition active:scale-95"
        >
          <UserPlus size={18} aria-hidden="true" />
          Nuevo
        </Link>
      </div>

      <div className="relative mt-4">
        <label htmlFor="search" className="sr-only">
          Buscar socio por nombre, DNI o correo
        </label>
        <Search size={20} aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-4 my-auto text-slate-400" />
        <input
          id="search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Buscar por nombre, DNI o correo"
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
            <p className="font-bold">{hasText ? 'No encontramos a nadie con esa búsqueda' : 'Aún no hay socios registrados'}</p>
            <p className="mt-1 text-sm text-slate-500">
              {hasText ? 'Revisa el nombre o el número de documento.' : 'Registra al primero con el botón "Nuevo".'}
            </p>
          </div>
        )}

        {result.members.length > 0 && (
          <ul className={`grid gap-3 transition lg:grid-cols-2 ${isLoading ? 'opacity-50' : ''}`}>
            {result.members.map((member) => (
              <MemberCard key={member.id} member={member} />
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

export default Socios
