import { LoaderCircle, Mail, Phone, Plus } from 'lucide-react'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import ErrorState from '../../components/ErrorState'
import Notice from '../../components/Notice'
import { useRemoteData } from '../../hooks/useRemoteData'
import { roleLabel } from '../../lib/roles'
import { plural } from '../../lib/text'
import { STAFF_ROLES, listStaff } from '../../services/owner'
import PersonalFormDialog from './PersonalFormDialog'
import { staffStatus } from './staff'

const FILTERS = [
  { key: '', label: 'Todos' },
  { key: 'TRAINER', label: 'Coaches' },
  { key: 'RECEPTIONIST', label: 'Recepción' },
]

function StaffCard({ person }) {
  const status = staffStatus(person.status)

  return (
    <li className={`rounded-3xl bg-white p-4 ring-1 ring-brand-100 ${person.status === 'INACTIVO' ? 'opacity-80' : ''}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate font-bold">{person.fullName}</p>
          <p className="text-sm text-slate-500">
            {roleLabel(person.role)} · {person.documentType} {person.documentNumber}
          </p>
        </div>
        <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${status.className}`}>{status.label}</span>
      </div>

      {person.role === 'TRAINER' && <p className="mt-2 text-sm text-slate-600">{plural(person.assignedMembers ?? 0, 'socio asignado', 'socios asignados')}</p>}

      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-500">
        {person.phone && (
          <span className="flex min-h-8 items-center gap-1.5">
            <Phone size={14} aria-hidden="true" />
            {person.phone}
          </span>
        )}
        <span className="flex min-h-8 min-w-0 items-center gap-1.5">
          <Mail size={14} aria-hidden="true" className="shrink-0" />
          <span className="truncate">{person.email}</span>
        </span>
      </div>

      <div className="mt-3 border-t border-brand-100 pt-3">
        <Link
          to={`/dueno/personal/${person.id}`}
          className="inline-flex min-h-10 items-center rounded-full bg-brand-600 px-4 text-sm font-bold text-white transition active:scale-95"
        >
          Ver ficha
        </Link>
      </div>
    </li>
  )
}

function DuenoPersonal() {
  const [searchParams, setSearchParams] = useSearchParams()
  // El filtro de rol vive en la dirección (?rol=TRAINER). Un valor desconocido se ignora.
  const requested = searchParams.get('rol') ?? ''
  const role = STAFF_ROLES.includes(requested) ? requested : ''

  const staff = useRemoteData(listStaff)
  const [isCreating, setIsCreating] = useState(false)
  const [notice, setNotice] = useState('')

  function handleCreated(message) {
    setIsCreating(false)
    setNotice(message)
    staff.reload()
  }

  // El personal es poco: la API manda todo y aquí se filtra y se cuenta
  const all = staff.data ?? []
  const visible = role ? all.filter((person) => person.role === role) : all
  const countOf = (key) => (key ? all.filter((person) => person.role === key).length : all.length)

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold">Personal</h1>
        <button
          type="button"
          onClick={() => setIsCreating(true)}
          className="flex min-h-11 items-center gap-2 rounded-full bg-brand-600 px-5 text-sm font-bold text-white transition active:scale-95"
        >
          <Plus size={18} aria-hidden="true" />
          Nuevo
        </button>
      </div>
      <p className="mt-1 text-slate-500">Coaches y recepcionistas de tu gimnasio.</p>

      {staff.data && (
        <div className="mt-4 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Filtrar por rol">
          {FILTERS.map((filter) => (
            <button
              key={filter.key}
              type="button"
              onClick={() => setSearchParams(filter.key ? { rol: filter.key } : {})}
              aria-pressed={role === filter.key}
              className={`min-h-10 shrink-0 rounded-full px-4 text-sm font-bold ring-1 transition active:scale-95 ${
                role === filter.key ? 'bg-brand-600 text-white ring-brand-600' : 'bg-white text-slate-600 ring-brand-100'
              }`}
            >
              {filter.label} ({countOf(filter.key)})
            </button>
          ))}
        </div>
      )}

      <Notice message={notice} onClose={() => setNotice('')} />

      <div className="mt-5" aria-live="polite">
        {staff.error && <ErrorState message={staff.error} onRetry={staff.reload} />}

        {staff.isLoading && all.length === 0 && (
          <p role="status" className="flex items-center justify-center gap-2 py-10 text-slate-500">
            <LoaderCircle size={20} className="animate-spin" aria-hidden="true" />
            Cargando…
          </p>
        )}

        {!staff.error && !staff.isLoading && visible.length === 0 && (
          <div className="rounded-3xl bg-white p-6 text-center ring-1 ring-brand-100">
            <p className="font-bold">{all.length === 0 ? 'Aún no hay personal' : 'No hay nadie con ese rol'}</p>
            {all.length === 0 && <p className="mt-1 text-sm text-slate-500">Da de alta al primero con el botón "Nuevo".</p>}
          </div>
        )}

        {visible.length > 0 && (
          <ul className={`grid gap-3 transition lg:grid-cols-2 ${staff.isLoading ? 'opacity-50' : ''}`}>
            {visible.map((person) => (
              <StaffCard key={person.id} person={person} />
            ))}
          </ul>
        )}
      </div>

      {isCreating && <PersonalFormDialog onClose={() => setIsCreating(false)} onDone={handleCreated} />}
    </div>
  )
}

export default DuenoPersonal
