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