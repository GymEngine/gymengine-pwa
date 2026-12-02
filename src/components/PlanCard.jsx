import { Link } from 'react-router'
import { Check } from 'lucide-react'
import { formatMoney } from '../lib/billing'

// Muestra un plan y un enlace al checkout. Es un <Link> con aspecto de botón (nunca un <button> dentro de un <Link>).
function PlanCard({ plan, isCurrent = false }) {
  return (
    <article className={`rounded-3xl bg-white p-5 ${isCurrent ? 'ring-2 ring-brand-600' : 'ring-1 ring-brand-100'}`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          {isCurrent && (
            <span className="mb-1 inline-block rounded-full bg-brand-100 px-2.5 py-0.5 text-xs font-bold text-brand-700">
              Tu plan actual
            </span>
          )}
          <h3 className="text-lg font-extrabold">{plan.name}</h3>
          <p className="text-sm text-slate-500">{plan.days} días de acceso</p>
        </div>
        <p className="text-xl font-extrabold text-brand-700">{formatMoney(plan.priceCents)}</p>
      </div>

      <ul className="mt-3 space-y-1.5">
        {plan.perks.map((perk) => (
          <li key={perk} className="flex items-start gap-2 text-sm text-slate-600">
            <Check size={16} className="mt-0.5 shrink-0 text-emerald-600" aria-hidden="true" />
            {perk}
          </li>
        ))}
      </ul>

      <Link
        to={`/checkout/${plan.id}`}
        className="mt-4 block rounded-full bg-brand-600 px-6 py-3 text-center font-bold text-white transition active:scale-95"
      >
        {isCurrent ? `Renovar ${plan.name}` : `Elegir ${plan.name}`}
      </Link>
    </article>
  )
}

export default PlanCard