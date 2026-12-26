import { ApiError } from '../api'
import { toISODate, todayISO } from '../../lib/dates'

// Piezas que comparten las rutas simuladas de Recepción y del Coach.

// Como FastAPI: 422 con un error por campo
export function invalid(fields) {
  return new ApiError('INVALID_DATA', undefined, { status: 422, fields })
}

// Sin tildes y en minúsculas, para que "maria" encuentre "María"
export function normalize(text) {
  return String(text ?? '')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
}

// La membresía que más tarde vence (ignorando las anuladas)
export function currentMembership(socio) {
  const valid = socio.membresias.filter((item) => item.estado !== 'ANULADA')
  return valid.reduce((latest, item) => (!latest || item.fecha_fin > latest.fecha_fin ? item : latest), null)
}

// Congelamiento que está corriendo hoy (si lo hay)
export function activeFreeze(db, membershipId) {
  const today = todayISO()
  return (
    db.congelamientos.find(
      (freeze) =>
        freeze.membresia_id === membershipId &&
        freeze.estado === 'ACTIVO' &&
        freeze.fecha_inicio <= today &&
        freeze.fecha_fin >= today,
    ) ?? null
  )
}

export const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

// Una fecha válida de verdad: "2026-99-99" tiene la forma correcta pero no existe
export function isRealDate(text) {
  if (!ISO_DATE.test(text)) return false
  const [year, month, day] = text.split('-').map(Number)
  return toISODate(new Date(year, month - 1, day)) === text
}

// Valor único que significa "esta ruta no es de mi módulo" (un Symbol no se puede confundir con ningún dato real)
export const NOT_HANDLED = Symbol('not-handled')
