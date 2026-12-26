import { CircleCheck, LoaderCircle, Search, X } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import ErrorState from '../../components/ErrorState'
import MemberActionDialog from '../../components/members/MemberActionDialog'
import MemberCard from '../../components/members/MemberCard'
import StatCard from '../../components/StatCard'
import { useRemoteData } from '../../hooks/useRemoteData'
import { MEMBER_STATES, getMemberSummary, listOwnerMembers } from '../../services/owner'

const SEARCH_DELAY_MS = 300

// key = valor que viaja en la dirección (?estado=...) y a la API; count = de dónde sale el número del resumen
const FILTERS = [
  { key: '', label: 'Todos', count: (counts) => counts.all },
  { key: 'VIGENTE', label: 'Vigentes', count: (counts) => counts.active },
  { key: 'POR_VENCER', label: 'Por vencer', count: (counts) => counts.expiring },
  { key: 'VENCIDA', label: 'Vencidos', count: (counts) => counts.expired },
  { key: 'SIN_MEMBRESIA', label: 'Sin membresía', count: (counts) => counts.none },
]

const EMPTY_MESSAGES = {
  '': 'Aún no hay socios registrados',
  VIGENTE: 'No hay socios con membresía vigente',
  POR_VENCER: 'Nadie vence en los próximos 7 días',
  VENCIDA: 'No hay socios con la membresía vencida',
  SIN_MEMBRESIA: 'Todos los socios tienen o tuvieron una membresía',
}

// Tarjeta de cifra que lleva a la lista ya filtrada
function SummaryLink({ to, ...props }) {
  return (
    <Link to={to} className="block rounded-3xl transition active:scale-[0.98]">
      <StatCard {...props} hint="Ver quiénes son" />
    </Link>
  )
}

function DuenoSocios() {
  const [searchParams, setSearchParams] = useSearchParams()
  // El filtro vive en la dirección: se puede recargar, compartir o volver atrás sin perderlo. Un valor raro se ignora.
  const requested = searchParams.get('estado') ?? ''
  const state = MEMBER_STATES.includes(requested) ? requested : ''

  const [query, setQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [action, setAction] = useState(null) // { type, member } mientras hay una ventana abierta
  const [notice, setNotice] = useState('')

  // Esperamos a que deje de escribir antes de preguntar al servidor
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query), SEARCH_DELAY_MS)
    return () => clearTimeout(timer)
  }, [query])

  const loadMembers = useCallback(() => listOwnerMembers({ state, query: debouncedQuery }), [state, debouncedQuery])
  const members = useRemoteData(loadMembers)
  const summary = useRemoteData(getMemberSummary)

  function chooseState(key) {
    setSearchParams(key ? { estado: key } : {})
  }

  // Al terminar una acción: se cierra la ventana, se avisa y se vuelven a pedir la lista y las cifras
  function handleActionDone(message) {
    setAction(null)
    setNotice(message)
    members.reload()
    summary.reload()
  }

  const counts = summary.data?.counts
  const list = members.data ?? []
  const hasText = debouncedQuery.trim() !== ''

  return (
    <div>
      <h1 className="text-2xl font-extrabold">Socios</h1>
      <p className="mt-1 text-slate-500">Renovaciones, altas y estado de cada membresía.</p>

      {summary.error && !summary.isLoading && (
        <div className="mt-4">
          <ErrorState message={summary.error} onRetry={summary.reload} />
        </div>
      )}

      {summary.data && (
        <section aria-label="Resumen de renovaciones" className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-5">
          <SummaryLink to="/dueno/socios?estado=POR_VENCER" label="Vencen en 7 días" value={summary.data.expiringIn7Days} />
          <StatCard label="Vencen en 30 días" value={summary.data.expiringIn30Days} />
          <StatCard label="Renovaciones del mes" value={summary.data.renewalsThisMonth} />
          <StatCard label="Altas del mes" value={summary.data.newThisMonth} />
          <SummaryLink to="/dueno/socios?estado=VENCIDA" label="No renovaron (30 días)" value={summary.data.notRenewed} />
        </section>
      )}

      <div className="mt-5 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Filtrar por estado">
        {FILTERS.map((filter) => (
          <button
            key={filter.key}
            type="button"
            onClick={() => chooseState(filter.key)}
            aria-pressed={state === filter.key}
            className={`min-h-10 shrink-0 rounded-full px-4 text-sm font-bold ring-1 transition active:scale-95 ${
              state === filter.key ? 'bg-brand-600 text-white ring-brand-600' : 'bg-white text-slate-600 ring-brand-100'
            }`}
          >
            {filter.label}
            {counts && ` (${filter.count(counts)})`}
          </button>
        ))}
      </div>
      <p className="mt-1 text-xs text-slate-500">"Vigentes" incluye a los que están por vencer.</p>

      <div className="relative mt-3">
        <label htmlFor="owner-search" className="sr-only">
          Buscar socio por nombre, DNI o correo
        </label>
        <Search size={20} aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-4 my-auto text-slate-400" />
        <input
          id="owner-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Buscar por nombre, DNI o correo"
          autoComplete="off"
          className="w-full rounded-2xl bg-white py-3.5 pr-4 pl-12 text-base ring-1 ring-brand-100 outline-hidden transition placeholder:text-slate-400 focus:ring-2 focus:ring-brand-500"
        />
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

      <div className="mt-5" aria-live="polite">
        {members.error && <ErrorState message={members.error} onRetry={members.reload} />}

        {members.isLoading && list.length === 0 && (
          <p role="status" className="flex items-center justify-center gap-2 py-10 text-slate-500">
            <LoaderCircle size={20} className="animate-spin" aria-hidden="true" />
            Cargando…
          </p>
        )}

        {!members.error && !members.isLoading && list.length === 0 && (
          <div className="rounded-3xl bg-white p-6 text-center ring-1 ring-brand-100">
            <p className="font-bold">{hasText ? 'No encontramos a nadie con esa búsqueda' : EMPTY_MESSAGES[state]}</p>
            {hasText && <p className="mt-1 text-sm text-slate-500">Revisa el nombre o el número de documento, o cambia el filtro.</p>}
          </div>
        )}

        {list.length > 0 && (
          <ul className={`grid gap-3 transition lg:grid-cols-2 ${members.isLoading ? 'opacity-50' : ''}`}>
            {list.map((member) => (
              <MemberCard
                key={member.id}
                member={member}
                detailTo={`/dueno/socios/${member.id}`}
                onAction={(type, target) => setAction({ type, member: target })}
              />
            ))}
          </ul>
        )}
      </div>

      <MemberActionDialog action={action} onClose={() => setAction(null)} onDone={handleActionDone} />
    </div>
  )
}

export default DuenoSocios
