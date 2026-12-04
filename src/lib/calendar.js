import { addDays, parseDate, toISODate } from './dates'

// Funciones puras para trabajar con meses. Un mes se escribe 'YYYY-MM' (por ejemplo '2026-12').
// Recuerda: los meses de Date empiezan en 0 (enero = 0), por eso hay "month - 1" por todas partes.

// Cabecera del calendario: la semana empieza en lunes
export const WEEKDAYS = [
  { key: 'mon', label: 'L' },
  { key: 'tue', label: 'M' },
  { key: 'wed', label: 'X' },
  { key: 'thu', label: 'J' },
  { key: 'fri', label: 'V' },
  { key: 'sat', label: 'S' },
  { key: 'sun', label: 'D' },
]

// ¿Es un texto con forma de mes? (viene de la URL: no es confiable)
export function isValidMonthKey(value) {
  return typeof value === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(value)
}

// '2026-12-05' -> '2026-12'
export function monthOf(isoDate) {
  return isoDate.slice(0, 7)
}

// '2026-12' + 1 -> '2027-01'; '2026-01' - 1 -> '2025-12'
export function shiftMonth(monthKey, delta) {
  const [year, month] = monthKey.split('-').map(Number)
  return monthOf(toISODate(new Date(year, month - 1 + delta, 1)))
}

// Los días de un mes y cuántos huecos hay antes del día 1 (para alinear con el lunes)
export function buildMonth(monthKey) {
  const firstDay = parseDate(`${monthKey}-01`)
  const blanks = (firstDay.getDay() + 6) % 7 // getDay(): domingo = 0 ... sábado = 6
  const totalDays = new Date(firstDay.getFullYear(), firstDay.getMonth() + 1, 0).getDate() // día 0 del mes siguiente = último de este
  const days = Array.from({ length: totalDays }, (_, index) => `${monthKey}-${String(index + 1).padStart(2, '0')}`)

  return { blanks, days }
}

const monthTitle = new Intl.DateTimeFormat('es-PE', { month: 'long', year: 'numeric' })

// '2026-12' -> 'Diciembre de 2026'
export function formatMonthTitle(monthKey) {
  const text = monthTitle.format(parseDate(`${monthKey}-01`))
  return text.charAt(0).toUpperCase() + text.slice(1)
}

// El lunes de la semana de una fecha: '2026-12-02' (miércoles) -> '2026-11-30'
export function startOfWeek(isoDate) {
  const offset = (parseDate(isoDate).getDay() + 6) % 7
  return addDays(isoDate, -offset)
}
