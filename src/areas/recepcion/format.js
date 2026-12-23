import { daysUntil } from '../../lib/dates'
import { toCents } from '../../lib/money'

const moneyFormatter = new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' })

export function formatMoney(amount) {
  return moneyFormatter.format(amount)
}

const EXPIRING_SOON_DAYS = 7

// Estado de membresía de un socio para mostrar en pantalla
export function membershipStatus(member) {
  if (!member.expiresAt) {
    return { key: 'NONE', label: 'Sin membresía', className: 'bg-slate-100 text-slate-700' }
  }

  if (member.frozenUntil) {
    return { key: 'FROZEN', label: 'Congelada', className: 'bg-sky-100 text-sky-800' }
  }

  if (!member.isActive) {
    return { key: 'EXPIRED', label: 'Vencida', className: 'bg-red-100 text-red-800' }
  }

  const left = daysUntil(member.expiresAt)
  if (left <= EXPIRING_SOON_DAYS) {
    const label = left <= 0 ? 'Vence hoy' : left === 1 ? 'Vence mañana' : `Vence en ${left} días`
    return { key: 'EXPIRING', label, className: 'bg-amber-100 text-amber-900' }
  }

  return { key: 'ACTIVE', label: 'Vigente', className: 'bg-emerald-100 text-emerald-800' }
}

// Diferencia de caja = efectivo contado - efectivo esperado. Se compara en céntimos para evitar errores de decimales.
export function describeDifference(difference) {
  const cents = toCents(difference)
  if (cents === 0) return { key: 'EXACT', label: 'Cuadra exacto', className: 'bg-emerald-100 text-emerald-800' }
  if (cents > 0) return { key: 'OVER', label: `Sobran ${formatMoney(cents / 100)}`, className: 'bg-amber-100 text-amber-900' }
  return { key: 'SHORT', label: `Faltan ${formatMoney(Math.abs(cents) / 100)}`, className: 'bg-red-100 text-red-800' }
}
