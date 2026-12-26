import { addDays, daysBetween, todayISO } from '../../lib/dates'
import { centsToText } from '../../lib/money'
import { loadDb } from './db'
import { currentMembership, invalid, ISO_DATE, isRealDate, NOT_HANDLED } from './helpers'
import { handleOwnerMembersRoute } from './ownerMembers'
import { handleOwnerPlansRoute } from './ownerPlans'
import { handleOwnerStaffRoute } from './ownerStaff'
import { listPayments } from './payments'

// Rutas simuladas del Dueño.
//  - GET /analytics/gimnasio/dashboard SÍ está en el contrato (socios vigentes e ingresos del mes).
//  - GET /owner/ingresos es una PROPUESTA: el contrato no tiene ingresos por día ni por método de pago.
// Lo que el contrato no dice está marcado como SUPOSICIÓN.

const MAX_RANGE_DAYS = 92 // SUPOSICIÓN: un rango de más de 3 meses se rechaza (evita respuestas enormes)

const sum = (payments) => payments.reduce((total, payment) => total + payment.cents, 0)

// ---------- GET /analytics/gimnasio/dashboard ----------
function dashboard() {
  const db = loadDb()
  const today = todayISO()
  const monthStart = `${today.slice(0, 8)}01`

  // SUPOSICIÓN: "socio vigente" = su membresía más reciente (no anulada) todavía no venció; una congelada también cuenta
  const activeMembers = db.socios.filter((socio) => {
    const current = currentMembership(socio)
    return current !== null && current.fecha_fin >= today
  }).length

  // SUPOSICIÓN: "ingresos del mes" = del día 1 del mes calendario hasta hoy
  const thisMonth = listPayments(db).filter((payment) => payment.date >= monthStart && payment.date <= today)
  const memberships = sum(thisMonth.filter((payment) => payment.kind === 'MEMBERSHIP'))
  const passes = sum(thisMonth.filter((payment) => payment.kind === 'PASS'))

  return {
    socios_vigentes: activeMembers,
    ingresos_membresias_mes: centsToText(memberships),
    ingresos_pases_mes: centsToText(passes),
    ingresos_totales_mes: centsToText(memberships + passes),
  }
}

// ---------- GET /owner/ingresos?desde=&hasta= ----------
// PROPUESTA. Una fila por CADA día del rango (con ceros si no hubo cobros): así el gráfico no tiene que rellenar huecos.
function income(url) {
  const today = todayISO()
  const from = url.searchParams.get('desde') || `${today.slice(0, 8)}01`
  const to = url.searchParams.get('hasta') || today

  const fields = {}
  if (!ISO_DATE.test(from) || !isRealDate(from)) fields.desde = 'Input should be a valid date'
  if (!ISO_DATE.test(to) || !isRealDate(to)) fields.hasta = 'Input should be a valid date'
  if (Object.keys(fields).length === 0) {
    if (to < from) fields.hasta = 'La fecha final no puede ser anterior a la inicial'
    else if (daysBetween(from, to) + 1 > MAX_RANGE_DAYS) fields.hasta = `El rango máximo es de ${MAX_RANGE_DAYS} días`
  }
  if (Object.keys(fields).length > 0) throw invalid(fields)

  const payments = listPayments(loadDb()).filter((payment) => payment.date >= from && payment.date <= to)

  const byDay = []
  for (let offset = 0; offset <= daysBetween(from, to); offset += 1) {
    const date = addDays(from, offset)
    const ofDay = payments.filter((payment) => payment.date === date)
    const memberships = sum(ofDay.filter((payment) => payment.kind === 'MEMBERSHIP'))
    const passes = sum(ofDay.filter((payment) => payment.kind === 'PASS'))
    byDay.push({
      fecha: date,
      total_membresias: centsToText(memberships),
      total_pases_diarios: centsToText(passes),
      total: centsToText(memberships + passes),
    })
  }

  const byMethod = new Map()
  for (const payment of payments) {
    const current = byMethod.get(payment.method) ?? { cents: 0, count: 0 }
    byMethod.set(payment.method, { cents: current.cents + payment.cents, count: current.count + 1 })
  }

  const memberships = payments.filter((payment) => payment.kind === 'MEMBERSHIP')
  const passes = payments.filter((payment) => payment.kind === 'PASS')

  return {
    desde: from,
    hasta: to,
    total_general: centsToText(sum(payments)),
    total_membresias: centsToText(sum(memberships)),
    total_pases_diarios: centsToText(sum(passes)),
    cantidad_membresias: memberships.length,
    cantidad_pases_diarios: passes.length,
    por_metodo: [...byMethod.entries()]
      .sort((a, b) => b[1].cents - a[1].cents)
      .map(([method, value]) => ({ metodo_pago: method, total: centsToText(value.cents), cantidad: value.count })),
    por_dia: byDay,
  }
}

// ---------- Tabla de rutas ----------
export function handleOwnerRoute(route, url, body) {
  if (route === 'GET /analytics/gimnasio/dashboard') return dashboard()
  if (route === 'GET /owner/ingresos') return income(url)

  // Socios, planes y personal viven en sus propios archivos: se les pregunta uno tras otro
  const members = handleOwnerMembersRoute(route, url)
  if (members !== NOT_HANDLED) return members
  const plans = handleOwnerPlansRoute(route, body)
  if (plans !== NOT_HANDLED) return plans
  return handleOwnerStaffRoute(route, body)
}
