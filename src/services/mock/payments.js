import { toISODate } from '../../lib/dates'
import { toCents } from '../../lib/money'

// Todos los cobros de la base simulada, en una sola lista: membresías (por el día en que se registró el pago) y pases diarios.
// La usan la caja del día (Recepción) y los ingresos del Dueño: así ambos siempre cuadran.
// SUPOSICIÓN: las membresías ANULADAS y los pases ANULADOS no suman (se asume que se devolvió el dinero). Falta confirmarlo.
export function listPayments(db) {
  const memberships = db.socios
    .flatMap((socio) => socio.membresias)
    .filter((item) => item.estado !== 'ANULADA')
    .map((item) => ({ date: toISODate(new Date(item.created_at)), kind: 'MEMBERSHIP', method: item.metodo_pago, cents: toCents(item.monto_pagado) }))

  const passes = db.pases
    .filter((pass) => pass.estado !== 'ANULADO')
    .map((pass) => ({ date: pass.fecha, kind: 'PASS', method: pass.metodo_pago, cents: toCents(pass.monto_pagado) }))

  return [...memberships, ...passes]
}

// Los cobros de un solo día, separados en membresías y pases
export function paymentsOf(db, date) {
  const day = listPayments(db).filter((payment) => payment.date === date)
  return {
    memberships: day.filter((payment) => payment.kind === 'MEMBERSHIP'),
    passes: day.filter((payment) => payment.kind === 'PASS'),
  }
}
