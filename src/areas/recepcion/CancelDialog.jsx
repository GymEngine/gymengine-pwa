import { useState } from 'react'
import Dialog from '../../components/Dialog'
import { validateCancellation } from '../../lib/validators'
import { cancelMembership } from '../../services/reception'

function CancelDialog({ member, onClose, onDone }) {
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    const errors = validateCancellation({ reason })
    if (errors.reason) {
      setError(errors.reason)
      return
    }

    setIsLoading(true)
    try {
      await cancelMembership({ membershipId: member.membershipId, reason })
      onDone(`Membresía de ${member.fullName} anulada.`)
    } catch (caught) {
      setError(caught.code === 'CONFLICT' ? 'Esa membresía ya estaba anulada.' : caught.message)
      setIsLoading(false)
    }
  }

  return (
    <Dialog title="Anular membresía" onClose={onClose}>
      <p className="-mt-2 mb-4 text-sm text-slate-500">{member.fullName}</p>
      <p className="mb-4 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-800">
        Esta acción no se puede deshacer. El socio dejará de tener acceso con esta membresía.
      </p>
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label htmlFor="reason" className="mb-1.5 block text-sm font-semibold text-slate-700">
            Motivo de la anulación
          </label>
          <textarea
            id="reason"
            rows={3}
            value={reason}
            onChange={(event) => {
              setReason(event.target.value)
              setError('')
            }}
            aria-invalid={error ? 'true' : 'false'}
            aria-describedby={error ? 'reason-error' : undefined}
            className={`w-full rounded-2xl bg-white px-4 py-3 text-base ring-1 outline-hidden focus:ring-2 ${
              error ? 'ring-red-400 focus:ring-red-500' : 'ring-brand-100 focus:ring-brand-500'
            }`}
          />
          {error && (
            <p id="reason-error" className="mt-1.5 text-sm font-medium text-red-600">
              {error}
            </p>
          )}
        </div>
        <button
          type="submit"
          disabled={isLoading}
          className="min-h-12 w-full rounded-full bg-red-600 px-6 font-bold text-white transition active:scale-95 disabled:opacity-70"
        >
          {isLoading ? 'Anulando...' : 'Anular membresía'}
        </button>
      </form>
    </Dialog>
  )
}

export default CancelDialog
