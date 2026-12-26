import { LoaderCircle } from 'lucide-react'
import { useState } from 'react'
import Dialog from '../../components/Dialog'
import { plural } from '../../lib/text'
import { updatePlan } from '../../services/owner'

// Confirma activar o desactivar un plan (desactivar cambia lo que ve Recepción, por eso se pide confirmación)
function PlanStatusDialog({ plan, onClose, onDone }) {
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const willActivate = !plan.active

  async function handleConfirm() {
    setIsLoading(true)
    try {
      await updatePlan({ id: plan.id, active: willActivate })
      onDone(willActivate ? `Plan "${plan.name}" activado: Recepción ya lo puede vender.` : `Plan "${plan.name}" desactivado: Recepción ya no lo ofrece.`)
    } catch (caught) {
      setError(caught.code === 'NOT_FOUND' ? 'Ese plan ya no existe.' : caught.message)
      setIsLoading(false)
    }
  }

  return (
    <Dialog title={willActivate ? 'Activar plan' : 'Desactivar plan'} onClose={onClose}>
      <p className="-mt-2 mb-4 text-sm text-slate-500">{plan.name}</p>
      {willActivate ? (
        <p className="text-slate-700">Recepción volverá a ofrecer este plan al registrar o renovar membresías.</p>
      ) : (
        <p className="text-slate-700">
          Recepción dejará de ofrecer este plan. {plan.activeMembers > 0 ? `Los ${plural(plan.activeMembers, 'socio vigente', 'socios vigentes')} conservan su membresía hasta que venza.` : 'Ningún socio vigente lo usa hoy.'}
        </p>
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
          disabled={isLoading}
          className={`flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full px-6 font-bold text-white transition active:scale-95 disabled:opacity-70 ${willActivate ? 'bg-brand-600' : 'bg-red-600'}`}
        >
          {isLoading && <LoaderCircle size={18} className="animate-spin" aria-hidden="true" />}
          {willActivate ? 'Activar plan' : 'Desactivar plan'}
        </button>
        <button type="button" onClick={onClose} className="min-h-12 flex-1 rounded-full bg-white px-6 font-bold text-slate-700 ring-1 ring-slate-200 transition active:scale-95">
          Cancelar
        </button>
      </div>
    </Dialog>
  )
}

export default PlanStatusDialog
