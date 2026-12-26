import { formatDate } from '../lib/dates'
import { describeDifference } from '../lib/cash'
import { formatMoney } from '../lib/money'

// Lista de cierres de caja (Recepción: "Cierres anteriores"; Dueño: historial de cierres)
function CashClosingList({ closings }) {
  return (
    <ul className="space-y-2">
      {closings.map((closing) => {
        const difference = describeDifference(closing.difference)
        return (
          <li key={closing.id} className="rounded-2xl bg-white p-4 ring-1 ring-brand-100">
            <div className="flex items-center justify-between gap-3">
              <p className="font-bold">{formatDate(closing.date)}</p>
              <span className={`rounded-full px-3 py-1 text-xs font-bold ${difference.className}`}>{difference.label}</span>
            </div>
            <p className="mt-1 text-sm text-slate-600">
              Esperado {formatMoney(closing.expectedCash)} · Contado {formatMoney(closing.countedCash)} · Digital{' '}
              {formatMoney(closing.digitalTotal)}
            </p>
            {closing.note && <p className="mt-1 text-sm text-slate-500">“{closing.note}”</p>}
          </li>
        )
      })}
    </ul>
  )
}

export default CashClosingList
