import { LoaderCircle, Search } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import Dialog from '../../components/Dialog'
import ErrorState from '../../components/ErrorState'
import { useRemoteData } from '../../hooks/useRemoteData'
import { assignMember, listOwnerMembers } from '../../services/owner'

const SEARCH_DELAY_MS = 300

// Busca socios y los asigna a un coach. La ventana se queda abierta para asignar varios seguidos.
// onChanged: avisa a la ficha que los socios del coach cambiaron (para que vuelva a pedirlos).
function AssignMembersDialog({ staff, onClose, onChanged }) {
  const [query, setQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [busyId, setBusyId] = useState(null) // socio que se está asignando ahora
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query), SEARCH_DELAY_MS)
    return () => clearTimeout(timer)
  }, [query])

  const load = useCallback(() => listOwnerMembers({ query: debouncedQuery }), [debouncedQuery])
  const results = useRemoteData(load)
  // Los que ya son de este coach no se ofrecen
  const available = (results.data ?? []).filter((member) => member.coachId == null || String(member.coachId) !== String(staff.id))

  async function handleAssign(member) {
    setBusyId(member.id)
    setError('')
    setMessage('')
    try {
      await assignMember({ staffId: staff.id, memberId: member.id })
      setMessage(`${member.fullName} ahora es socio de ${staff.fullName}.`)
      results.reload()
      onChanged()
    } catch (caught) {
      setError(caught.code === 'CONFLICT' ? 'Ese coach ya no puede recibir socios (¿sin acceso o ya no es coach?).' : caught.message)
    } finally {
      setBusyId(null)
    }
  }

  return (
    <Dialog title="Asignar socios" onClose={onClose}>
      <p className="-mt-2 mb-4 text-sm text-slate-500">Coach: {staff.fullName}</p>

      <div className="relative">
        <label htmlFor="assign-search" className="sr-only">
          Buscar socio por nombre, DNI o correo
        </label>
        <Search size={20} aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-4 my-auto text-slate-400" />
        <input
          id="assign-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Buscar por nombre, DNI o correo"
          autoComplete="off"
          className="w-full rounded-2xl bg-white py-3.5 pr-4 pl-12 text-base ring-1 ring-brand-100 outline-hidden transition placeholder:text-slate-400 focus:ring-2 focus:ring-brand-500"
        />
      </div>

      {message && (
        <p role="status" className="mt-3 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900">
          {message}
        </p>
      )}
      {error && (
        <p role="alert" className="mt-3 rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {error}
        </p>
      )}

      <div className="mt-4" aria-live="polite">
        {results.error && <ErrorState message={results.error} onRetry={results.reload} />}
        {results.isLoading && available.length === 0 && (
          <p role="status" className="flex items-center justify-center gap-2 py-6 text-slate-500">
            <LoaderCircle size={20} className="animate-spin" aria-hidden="true" />
            Buscando…
          </p>
        )}
        {!results.error && !results.isLoading && available.length === 0 && (
          <p className="rounded-2xl bg-slate-50 p-4 text-center text-sm text-slate-500">No hay socios para asignar con esa búsqueda.</p>
        )}
        {available.length > 0 && (
          <ul className={`divide-y divide-brand-100 rounded-2xl ring-1 ring-brand-100 transition ${results.isLoading ? 'opacity-50' : ''}`}>
            {available.map((member) => (
              <li key={member.id} className="flex items-center justify-between gap-3 p-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold">{member.fullName}</p>
                  <p className="truncate text-xs text-slate-500">{member.coachName ? `Hoy con ${member.coachName}` : 'Sin coach'}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleAssign(member)}
                  disabled={busyId !== null}
                  className="min-h-10 shrink-0 rounded-full bg-brand-600 px-4 text-sm font-bold text-white transition active:scale-95 disabled:opacity-50"
                >
                  {busyId === member.id ? 'Asignando…' : member.coachName ? 'Pasar aquí' : 'Asignar'}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Dialog>
  )
}

export default AssignMembersDialog
