import { LoaderCircle } from 'lucide-react'
import { useState } from 'react'
import Dialog from '../../components/Dialog'
import { plural } from '../../lib/text'
import { updateStaff } from '../../services/owner'

// Confirma quitar o devolver el acceso a una persona del personal. Nunca se borra a nadie: su historial se conserva.
function PersonalStatusDialog({ staff, onClose, onDone }) {
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const willActivate = staff.status === 'INACTIVO'
  // Un coach con socios no se puede desactivar: primero se reasignan (la API también lo exige)
  const blockedBy = !willActivate && staff.assignedMembers > 0 ? staff.assignedMembers : 0

  async function handleConfirm() {
    setIsLoading(true)
    try {
      await updateStaff({ id: staff.id, active: willActivate })
      onDone(willActivate ? `${staff.fullName} recuperó el acceso.` : `${staff.fullName} ya no tiene acceso. Su historial se conserva.`)
    } catch (caught) {
      if (caught.code === 'CONFLICT') setError('Todavía tiene socios asignados. Quítaselos o pásalos a otro coach primero.')
      else setError(caught.code === 'NOT_FOUND' ? 'Esa persona ya no existe.' : caught.message)
      setIsLoading(false)
    }
  }

  return (
    <Dialog title={willActivate ? 'Devolver acceso' : 'Quitar acceso'} onClose={onClose}>
      <p className="-mt-2 mb-4 text-sm text-slate-500">{staff.fullName}</p>
      {willActivate ? (
        <p className="text-slate-700">Podrá volver a iniciar sesión. Si nunca activó su cuenta, seguirá pendiente de activarla.</p>
      ) : blockedBy > 0 ? (
        <p className="text-slate-700">
          Tiene {plural(blockedBy, 'socio asignado', 'socios asignados')}. Quítaselos o pásalos a otro coach antes de quitarle el acceso.
        </p>
      ) : (
        <p className="text-slate-700">Dejará de poder iniciar sesión. No se borra nada: su historial se conserva y puedes devolverle el acceso cuando quieras.</p>
      )}

      {error && (
        <div role="alert" className="mt-4 rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {error}
        </div>
      )}

      <div className="mt-5 flex flex-col gap-2 sm:flex-row-reverse">
        <button
          type="button"
          onClick={handleConfirm}
          disabled={isLoading || blockedBy > 0}
          className={`flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full px-6 font-bold text-white transition active:scale-95 disabled:opacity-50 ${willActivate ? 'bg-brand-600' : 'bg-red-600'}`}
        >
          {isLoading && <LoaderCircle size={18} className="animate-spin" aria-hidden="true" />}
          {willActivate ? 'Devolver acceso' : 'Quitar acceso'}
        </button>
        <button type="button" onClick={onClose} className="min-h-12 flex-1 rounded-full bg-white px-6 font-bold text-slate-700 ring-1 ring-slate-200 transition active:scale-95">
          Cancelar
        </button>
      </div>
    </Dialog>
  )
}

export default PersonalStatusDialog
