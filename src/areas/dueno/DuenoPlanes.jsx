import { CircleCheck, LoaderCircle, Plus, X } from 'lucide-react'
import { useState } from 'react'
import ErrorState from '../../components/ErrorState'
import { useRemoteData } from '../../hooks/useRemoteData'
import { formatMoney } from '../../lib/money'
import { plural } from '../../lib/text'
import { listOwnerPlans } from '../../services/owner'
import PlanFormDialog from './PlanFormDialog'
import PlanPriceDialog from './PlanPriceDialog'
import PlanStatusDialog from './PlanStatusDialog'

const DIALOGS = { create: PlanFormDialog, price: PlanPriceDialog, status: PlanStatusDialog }

function PlanCard({ plan, onAction }) {
  return (
    <li className={`rounded-3xl bg-white p-4 ring-1 ring-brand-100 ${plan.active ? '' : 'opacity-80'}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate font-bold">{plan.name}</p>
          <p className="text-sm text-slate-500">{plan.days} días</p>
        </div>
        <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${plan.active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'}`}>
          {plan.active ? 'Activo' : 'Inactivo'}
        </span>
      </div>

      <p className="mt-2 text-2xl font-extrabold">{formatMoney(plan.price)}</p>
      <p className="text-sm text-slate-600">{plural(plan.activeMembers, 'socio vigente', 'socios vigentes')}</p>

      <div className="mt-3 flex flex-wrap gap-2 border-t border-brand-100 pt-3">
        <button
          type="button"
          onClick={() => onAction('price', plan)}
          className="min-h-10 rounded-full bg-white px-4 text-sm font-bold text-brand-700 ring-1 ring-brand-100 transition active:scale-95"
        >
          Editar precio
        </button>
        <button
          type="button"
          onClick={() => onAction('status', plan)}
          className={`min-h-10 rounded-full bg-white px-4 text-sm font-bold ring-1 transition active:scale-95 ${plan.active ? 'text-red-700 ring-red-200' : 'text-brand-700 ring-brand-100'}`}
        >
          {plan.active ? 'Desactivar' : 'Activar'}
        </button>
      </div>
    </li>
  )
}

function DuenoPlanes() {
  const plans = useRemoteData(listOwnerPlans)
  const [action, setAction] = useState(null) // { type, plan } mientras hay una ventana abierta
  const [notice, setNotice] = useState('')

  function handleDone(message) {
    setAction(null)
    setNotice(message)
    plans.reload()
  }

  const ActionDialog = action ? DIALOGS[action.type] : null
  const list = plans.data ?? []

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold">Planes</h1>
        <button
          type="button"
          onClick={() => setAction({ type: 'create' })}
          className="flex min-h-11 items-center gap-2 rounded-full bg-brand-600 px-5 text-sm font-bold text-white transition active:scale-95"
        >
          <Plus size={18} aria-hidden="true" />
          Nuevo plan
        </button>
      </div>
      <p className="mt-1 text-slate-500">Los planes inactivos no se ofrecen en Recepción.</p>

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
        {plans.error && <ErrorState message={plans.error} onRetry={plans.reload} />}

        {plans.isLoading && list.length === 0 && (
          <p role="status" className="flex items-center justify-center gap-2 py-10 text-slate-500">
            <LoaderCircle size={20} className="animate-spin" aria-hidden="true" />
            Cargando…
          </p>
        )}

        {!plans.error && !plans.isLoading && list.length === 0 && (
          <div className="rounded-3xl bg-white p-6 text-center ring-1 ring-brand-100">
            <p className="font-bold">Aún no hay planes</p>
            <p className="mt-1 text-sm text-slate-500">Crea el primero con el botón "Nuevo plan".</p>
          </div>
        )}

        {list.length > 0 && (
          <ul className={`grid gap-3 transition sm:grid-cols-2 lg:grid-cols-3 ${plans.isLoading ? 'opacity-50' : ''}`}>
            {list.map((plan) => (
              <PlanCard key={plan.id} plan={plan} onAction={(type, target) => setAction({ type, plan: target })} />
            ))}
          </ul>
        )}
      </div>

      {ActionDialog && <ActionDialog plan={action.plan} onClose={() => setAction(null)} onDone={handleDone} />}
    </div>
  )
}

export default DuenoPlanes
