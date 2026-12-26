import { daysUntil } from '../../lib/dates'

// "Hoy", "Ayer", "Hace 3 días" o "Aún no ha venido" a partir de una fecha 'AAAA-MM-DD'
export function describeVisit(iso) {
  if (!iso) return 'Aún no ha venido'
  const daysAgo = -daysUntil(iso)
  if (daysAgo <= 0) return 'Hoy'
  if (daysAgo === 1) return 'Ayer'
  return `Hace ${daysAgo} días`
}

// Fecha de una nota (llega como momento completo, p. ej. 2026-12-15T23:40:00.000Z): se muestra en hora local
export function formatNoteDate(timestamp) {
  return new Date(timestamp).toLocaleDateString('es-PE', { day: 'numeric', month: 'short', year: 'numeric' })
}

// +1.2 kg / −2.1 kg / Sin cambios. Se redondea a 1 decimal: 66.4 - 68.5 da -2.0999999999999943 en JavaScript
export function formatChange(from, to, unit) {
  const delta = Number((to - from).toFixed(1))
  if (delta === 0) return 'Sin cambios'
  return `${delta > 0 ? '+' : '−'}${Math.abs(delta).toFixed(1)} ${unit}`
}

// 90 -> "1 min 30 s", 60 -> "1 min", 45 -> "45 s", 0 -> "Sin descanso"
export function formatRest(seconds) {
  if (seconds === null || seconds === undefined) return '—'
  if (seconds === 0) return 'Sin descanso'
  if (seconds < 60) return `${seconds} s`
  const rest = seconds % 60
  return rest === 0 ? `${seconds / 60} min` : `${Math.floor(seconds / 60)} min ${rest} s`
}

// "3 × 8-10"
export function describeSets(row) {
  return `${row.sets} × ${row.reps || '—'}`
}
