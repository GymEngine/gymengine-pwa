import { formatMoney } from '../../lib/money'
import { paymentMethodLabel } from '../../lib/payments'
import { plural } from '../../lib/text'

// Cuánto entró por cada método de pago, de mayor a menor, con una barra proporcional al método que más recaudó
function MethodBreakdown({ methods, total }) {
  if (methods.length === 0) return <p className="text-sm text-slate-500">No hubo cobros en este período.</p>

  const biggest = Math.max(...methods.map((item) => item.total))

  return (
    <ul className="space-y-3">
      {methods.map((item) => {
        const share = total > 0 ? Math.round((item.total / total) * 100) : 0
        return (
          <li key={item.method} className="rounded-2xl bg-white p-4 ring-1 ring-brand-100">
            <div className="flex items-baseline justify-between gap-3">
              <p className="font-bold">{paymentMethodLabel(item.method)}</p>
              <p className="font-extrabold">{formatMoney(item.total)}</p>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-brand-100">
              <div className="h-full bg-brand-600" style={{ width: `${biggest > 0 ? (item.total / biggest) * 100 : 0}%` }} />
            </div>
            <p className="mt-1.5 text-xs text-slate-500">
              {share}% del total · {plural(item.count, 'cobro', 'cobros')}
            </p>
          </li>
        )
      })}
    </ul>
  )
}

export default MethodBreakdown
