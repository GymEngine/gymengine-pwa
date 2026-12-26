import { addDays, todayISO } from '../../lib/dates'

export const MAX_RANGE_DAYS = 92

// '2026-12-26' -> '2026-12-01'
const startOfMonth = (iso) => `${iso.slice(0, 8)}01`

// Los períodos rápidos del selector. Se calculan con la fecha de hoy (en hora local), nunca guardados.
export function periodPresets(today = todayISO()) {
  const lastMonthEnd = addDays(startOfMonth(today), -1) // el día anterior al 1 de este mes = último día del mes pasado
  return [
    { key: 'month', label: 'Este mes', from: startOfMonth(today), to: today },
    { key: 'last-month', label: 'Mes pasado', from: startOfMonth(lastMonthEnd), to: lastMonthEnd },
    { key: 'last-30', label: 'Últimos 30 días', from: addDays(today, -29), to: today },
  ]
}
