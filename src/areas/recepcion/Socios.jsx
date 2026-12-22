import { CircleCheck, LoaderCircle, Mail, Phone, RefreshCw, Search, Snowflake, UserPlus, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import ErrorState from '../../components/ErrorState'
import { daysUntil, formatDate } from '../../lib/dates'
import { searchMembers } from '../../services/reception'
import CancelDialog from './CancelDialog'
import FreezeDialog from './FreezeDialog'
import RenewDialog from './RenewDialog'
import { membershipStatus } from './format'

const SEARCH_DELAY_MS = 300

const ACTION_DIALOGS = { renew: RenewDialog, freeze: FreezeDialog, cancel: CancelDialog }

function ActionButton({ icon: Icon, label, onClick, tone = 'brand' }) {
  const colors = tone === 'danger' ? 'text-red-700 ring-red-200' : 'text-brand-700 ring-brand-100'
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex min-h-10 items-center gap-1.5 rounded-full bg-white px-4 text-sm font-bold ring-1 transition active:scale-95 ${colors}`}
    >
      <Icon size={16} aria-hidden="true" />
      {label}
    </button>
  )
}

function MemberCard({ member, onAction }) {
  const status = membershipStatus(member)
  // Anular y congelar necesitan el id de la membresía; si la API no lo manda, no se ofrecen
  const canFreeze = member.membershipId && member.isActive && !member.frozenUntil
  const canCancel = Boolean(member.membershipId)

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
          {member.planName && <strong>{member.planName} · </strong>}
          {member.isActive ? 'Vence' : 'Venció'} el {formatDate(member.expiresAt)}
          {!member.isActive && ` (hace ${Math.abs(daysUntil(member.expiresAt))} días)`}
          {member.frozenUntil && ` · Congelada hasta el ${formatDate(member.frozenUntil)}`}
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

      <div className="mt-3 flex flex-wrap gap-2 border-t border-brand-100 pt-3">
        <ActionButton icon={RefreshCw} label="Renovar" onClick={() => onAction('renew', member)} />
        {canFreeze && <ActionButton icon={Snowflake} label="Congelar" onClick={() => onAction('freeze', member)} />}
        {canCancel && <ActionButton icon={X} label="Anular" tone="danger" onClick={() => onAction('cancel', member)} />}
      </div>
    </li>
  )
}

function Socios() {
  const [query, setQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [retryKey, setRetryKey] = useState(0) // sube cada vez que hay que volver a pedir la lista
  const [action, setAction] = useState(null) // { type, member } mientras hay una ventana abierta
  const [notice, setNotice] = useState('')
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
  const ActionDialog = action ? ACTION_DIALOGS[action.type] : null

  // Al terminar una acción: se cierra la ventana, se avisa y se vuelve a pedir la lista actualizada
  function handleActionDone(message) {
    setAction(null)
    setNotice(message)
    setRetryKey((current) => current + 1)
  }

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
              <MemberCard key={member.id} member={member} onAction={(type, target) => setAction({ type, member: target })} />
            ))}
          </ul>
        )}
      </div>

      {ActionDialog && <ActionDialog member={action.member} onClose={() => setAction(null)} onDone={handleActionDone} />}
    </div>
  )
}

export default Socios
