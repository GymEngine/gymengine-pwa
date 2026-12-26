import { formatDate } from '../../lib/dates'
import { formatMoney } from '../../lib/money'

// Gráfico de barras apiladas hecho con divs (sin librerías): una barra por día, alta según lo cobrado.
// Abajo: el mismo dato en una tabla, para lectores de pantalla y para ver cifras exactas.
function DailyBars({ days }) {
  const max = Math.max(0, ...days.map((day) => day.total))
  const best = days.reduce((top, day) => (day.total > (top?.total ?? 0) ? day : top), null)
  const description = best
    ? `Ingresos por día. El mejor día fue el ${formatDate(best.date)} con ${formatMoney(best.total)}.`
    : 'Ingresos por día. No hubo cobros en este período.'

  return (
    <div>
      <div role="img" aria-label={description} className="flex h-40 items-end gap-px rounded-2xl bg-white p-3 ring-1 ring-brand-100">
        {days.map((day) => {
          const height = max > 0 ? (day.total / max) * 100 : 0
          return (
            <div key={day.date} title={`${formatDate(day.date)}: ${formatMoney(day.total)}`} className="flex h-full min-w-0 flex-1 flex-col justify-end">
              {/* Dentro de la barra, cada parte ocupa su porcentaje del total del día */}
              <div className="flex flex-col overflow-hidden rounded-t-sm" style={{ height: `${height}%`, minHeight: day.total > 0 ? 2 : 0 }}>
                <div className="bg-amber-400" style={{ flexGrow: day.dayPasses }} />
                <div className="bg-brand-600" style={{ flexGrow: day.memberships }} />
              </div>
            </div>
          )
        })}
      </div>
      <div className="mt-1.5 flex justify-between text-xs text-slate-500">
        <span>{formatDate(days[0].date)}</span>
        <span>{formatDate(days[days.length - 1].date)}</span>
      </div>
      <p className="mt-2 flex flex-wrap gap-x-4 text-xs text-slate-500">
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-brand-600" aria-hidden="true" />
          Membresías
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-amber-400" aria-hidden="true" />
          Pases diarios
        </span>
        {best && <span>Mejor día: {formatDate(best.date)} ({formatMoney(best.total)})</span>}
      </p>

      <details className="mt-3 rounded-2xl bg-white p-4 ring-1 ring-brand-100">
        <summary className="min-h-11 cursor-pointer text-sm font-bold text-brand-700">Ver detalle por día</summary>
        <table className="mt-2 w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-slate-500">
              <th className="py-1 font-semibold">Día</th>
              <th className="py-1 text-right font-semibold">Membresías</th>
              <th className="py-1 text-right font-semibold">Pases</th>
              <th className="py-1 text-right font-semibold">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-brand-100">
            {days
              .filter((day) => day.total > 0)
              .slice()
              .reverse()
              .map((day) => (
                <tr key={day.date}>
                  <td className="py-2">{formatDate(day.date)}</td>
                  <td className="py-2 text-right">{formatMoney(day.memberships)}</td>
                  <td className="py-2 text-right">{formatMoney(day.dayPasses)}</td>
                  <td className="py-2 text-right font-bold">{formatMoney(day.total)}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </details>
    </div>
  )
}

export default DailyBars
