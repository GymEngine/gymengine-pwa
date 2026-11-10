import { useState } from 'react'
import StatusBadge from './StatusBadge'

function MembershipCard({ plan, daysLeft, endDate }) {
  const [showDetails, setShowDetails] = useState(false)

  return (
    <article className="rounded-3xl bg-linear-to-br from-brand-500 to-brand-700 p-5 text-white shadow-lg shadow-brand-500/30">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-brand-100">Tu membresía</p>
          <h2 className="text-xl font-bold">{plan}</h2>
        </div>
        <StatusBadge daysLeft={daysLeft} />
      </div>

      <button type="button" onClick={() => setShowDetails(!showDetails)} className="mt-4 rounded-full bg-accent-400 px-4 py-2 text-sm font-bold text-slate-900 transition active:scale-95">
        {showDetails ? 'Ocultar detalles' : 'Ver detalles'}
      </button>

      {showDetails && (
        <p className="mt-4 text-sm text-brand-100">
          {daysLeft > 0 ? `Te quedan ${daysLeft} días` : daysLeft === 0 ? 'Tu membresía vence hoy' :'Tu membresía ya venció'}
          {' · '}Vence: {endDate}
        </p>
      )}

      {(showDetails && (daysLeft <= 0)) && (<p>Renueva tu plan</p>)}
    </article>
  )
}

export default MembershipCard