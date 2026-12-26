import { toCents } from '../../lib/money'

// El estado de membresía lo usan Recepción y el Coach: vive en lib/ y se vuelve a exportar aquí
export { membershipStatus } from '../../lib/membership'

const moneyFormatter = new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' })

export function formatMoney(amount) {
  return moneyFormatter.format(amount)
}

// Diferencia de caja = efectivo contado - efectivo esperado. Se compara en céntimos para evitar errores de decimales.
export function describeDifference(difference) {
  const cents = toCents(difference)
  if (cents === 0) return { key: 'EXACT', label: 'Cuadra exacto', className: 'bg-emerald-100 text-emerald-800' }
  if (cents > 0) return { key: 'OVER', label: `Sobran ${formatMoney(cents / 100)}`, className: 'bg-amber-100 text-amber-900' }
  return { key: 'SHORT', label: `Faltan ${formatMoney(Math.abs(cents) / 100)}`, className: 'bg-red-100 text-red-800' }
}
