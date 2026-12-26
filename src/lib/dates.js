const MS_PER_DAY = 1000 * 60 * 60 * 24 // un día en milisegundos

export function parseDate(isoDate) {
  const [year, month, day] = isoDate.split('-').map(Number) //separamos y convertimos a número la fehca
  return new Date(year, month - 1, day) // Creamos un objeto Date con el año, mes y día (el mes es 0-indexado)
}

export function daysUntil(isoDate) { //calcular cuántos días faltan para una fecha determinada.
  const today = new Date()
  today.setHours(0, 0, 0, 0) // Establecemos la hora a media noche para comparar fehcas
  return Math.round((parseDate(isoDate) - today) / MS_PER_DAY) // Calculamos la diferencia en milisegundos y la convertimos a días (redondeado)
}

// Días entre dos fechas AAAA-MM-DD (positivo si la segunda es posterior)
export function daysBetween(fromISO, toISO) {
  return Math.round((parseDate(toISO) - parseDate(fromISO)) / MS_PER_DAY)
}

const shortDate = new Intl.DateTimeFormat('es-PE', { // Formato de fecha corto para Perú
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

const longDate = new Intl.DateTimeFormat('es-PE', { // Formato de fecha largo para Perú
  weekday: 'long',
  day: 'numeric',
  month: 'long',
})

const dayAndTime = new Intl.DateTimeFormat('es-PE', { // Formato de fecha y hora para Perú
  weekday: 'short',
  hour: 'numeric',
  minute: '2-digit',
})

export function formatDate(isoDate) {
  return shortDate.format(parseDate(isoDate))
}

export function formatLongDate(date = new Date()) {
  return longDate.format(date)
}

export function formatDayAndTime(isoDateTime) {
  return dayAndTime.format(new Date(isoDateTime))
}


// ---- Añadido en la Lección 6 ----

// Date -> 'YYYY-MM-DD' usando la hora LOCAL
export function toISODate(date = new Date()) {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

// Hoy en formato 'AAAA-MM-DD' usando la hora LOCAL.
// OJO: NO uses new Date().toISOString().slice(0, 10) para "hoy" (en UTC-5 después de las 7 p. m. daría mañana).
export function todayISO() {
  return toISODate(new Date())
}

// '2026-11-12' + 3 -> '2026-11-15'
export function addDays(isoDate, days) {
  const date = parseDate(isoDate)
  date.setDate(date.getDate() + days)
  return toISODate(date)
}

const weekdayShort = new Intl.DateTimeFormat('es-PE', { weekday: 'short' })
const timeOnly = new Intl.DateTimeFormat('es-PE', {
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
})

export function formatWeekdayShort(isoDate) {
  return weekdayShort.format(parseDate(isoDate))
}

export function dayOfMonth(isoDate) {
  return parseDate(isoDate).getDate()
}

// '2026-11-13T12:00:00.000Z' -> "07:00" (hora local)
export function formatTime(isoDateTime) {
  return timeOnly.format(new Date(isoDateTime))
}