// SERVICIO TEMPORAL: simula el backend de membresía, planes y pagos.
// Todo vive en localStorage (clave gym-billing) solo para sobrevivir a recargas;
// con FastAPI vivirá en la base de datos. Nunca se guardan datos de tarjetas.

import { addDays, daysUntil, toISODate } from '../lib/dates'
import { PAYMENT_METHODS } from '../lib/billing'

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

const STORAGE_KEY = 'gym-billing'
const FAIL = { membership: false, plans: false, payments: false }
// Interruptor de pruebas: true = el "banco" rechaza el pago (PAYMENT_DECLINED)
const SIMULATE_DECLINE = false

// Error con código: la interfaz decide por `code`, nunca comparando mensajes
export class GymError extends Error {
  constructor(code, message) {
    super(message)
    this.name = 'GymError'
    this.code = code
  }
}

// Los precios los define el SERVIDOR (en céntimos). El navegador solo manda el id del plan.
const PLANS = [
  {
    id: 'mensual',
    name: 'Plan Mensual',
    days: 30,
    priceCents: 12000,
    perks: ['Todas las clases grupales', 'Rutinas y seguimiento de progreso'],
  },
  {
    id: 'trimestral',
    name: 'Plan Trimestral',
    days: 90,
    priceCents: 30000,
    perks: ['Todas las clases grupales', 'Rutinas y seguimiento de progreso', 'Ahorras S/ 60 frente al mensual'],
  },
  {
    id: 'anual',
    name: 'Plan Anual',
    days: 365,
    priceCents: 96000,
    perks: ['Todas las clases grupales', 'Rutinas y seguimiento de progreso', 'Ahorras S/ 480 frente al mensual'],
  },
]

// ---------- Datos (el "servidor") ----------

// Siempre relativo a hoy, nunca fechas fijas. Del pago más antiguo al más reciente.
function seedStore() {
  const today = toISODate()

  return {
    1: {
      membership: { planId: 'mensual', plan: 'Plan Mensual', endDate: addDays(today, 21) },
      payments: [
        { id: 'pay-1', date: addDays(today, -69), planName: 'Plan Mensual', amountCents: 12000, method: 'tarjeta', status: 'paid' },
        { id: 'pay-2', date: addDays(today, -39), planName: 'Plan Mensual', amountCents: 12000, method: 'yape', status: 'paid' },
        { id: 'pay-3', date: addDays(today, -9), planName: 'Plan Mensual', amountCents: 12000, method: 'tarjeta', status: 'paid' },
      ],
    },
  }
}

function readStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : seedStore()
  } catch {
    return seedStore()
  }
}

function writeStore(store) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store))
}

// Cupones definidos en el SERVIDOR como lista (nunca un objeto indexado por texto del usuario).
const COUPONS = [
  { code: 'GYM10', percent: 10, firstPurchaseOnly: false },
  { code: 'PRIMERA20', percent: 20, firstPurchaseOnly: true },
]

function calcDiscount(account, plan, rawCode) {
  const code = String(rawCode ?? '').trim().toUpperCase()
  if (code === '') {
    return { code: '', percent: 0, discountCents: 0, totalCents: plan.priceCents }
  }

  const coupon = COUPONS.find((item) => item.code === code)
  if (!coupon) throw new GymError('INVALID_COUPON', 'Ese código no es válido.')

  if (coupon.firstPurchaseOnly && account.payments.length > 0) {
    throw new GymError('COUPON_NOT_ELIGIBLE', 'Ese código es solo para tu primera compra.')
  }

  const discountCents = Math.round((plan.priceCents * coupon.percent) / 100)
  return {
    code: coupon.code,
    percent: coupon.percent,
    discountCents,
    totalCents: plan.priceCents - discountCents,
  }
}

// Regla de negocio: si la membresía sigue vigente, el plan nuevo se SUMA al final; si ya venció, cuenta desde hoy.
function calcPeriod(membership, plan) {
  const isActive = membership !== null && daysUntil(membership.endDate) > 0
  const startDate = isActive ? membership.endDate : toISODate()

  return { startDate, endDate: addDays(startDate, plan.days), extendsCurrent: isActive }
}

// ---------- Consultas ----------

// { planId, plan, endDate } o null si no tiene membresía (la usa también classes.js para reservar)
export async function getMembership(userId) {
  await wait(600)
  if (FAIL.membership) throw new Error('No pudimos cargar tu membresía.')

  return readStore()[userId]?.membership ?? null
}

export async function getPlans() {
  await wait(500)
  if (FAIL.plans) throw new Error('No pudimos cargar los planes.')

  return PLANS
}

// Lo que verá la persona antes de pagar. Las fechas las calcula el servidor.
export async function getCheckoutSummary(userId, planId) {
  await wait(500)

  const plan = PLANS.find((item) => item.id === planId)
  if (!plan) throw new GymError('NOT_FOUND', 'No encontramos ese plan.')

  const membership = readStore()[userId]?.membership ?? null

  return { plan, ...calcPeriod(membership, plan) }
}

// Pagos del más reciente al más antiguo. Lista vacía = todavía no pagó nada.
export async function getPayments(userId) {
  await wait(600)
  if (FAIL.payments) throw new Error('No pudimos cargar tus pagos.')

  const payments = readStore()[userId]?.payments ?? []

  return [...payments].reverse()
}

// Busca SOLO entre los pagos de este usuario: si el id no existe o pertenece a otra persona,
// responde igual (NOT_FOUND) para no revelar que ese comprobante existe.
// En el backend real el userId saldrá del token y se responderá 404, no 403.
export async function getPayment(userId, paymentId) {
  await wait(500)
  if (FAIL.payments) throw new Error('No pudimos cargar el comprobante.')

  const payments = readStore()[userId]?.payments ?? []
  const payment = payments.find((item) => item.id === paymentId)
  if (!payment) throw new GymError('NOT_FOUND', 'No encontramos ese comprobante.')

  return payment
}

// ---------- Acciones (aquí el "servidor" aplica las reglas) ----------

// Valida un cupón y calcula el descuento sin guardar nada. El total final siempre se recalcula al pagar.
export async function applyCoupon(userId, planId, couponCode) {
  await wait(600)

  const plan = PLANS.find((item) => item.id === planId)
  if (!plan) throw new GymError('NOT_FOUND', 'No encontramos ese plan.')

  if (String(couponCode ?? '').trim() === '') {
    throw new GymError('INVALID_COUPON', 'Escribe tu código.')
  }

  const account = readStore()[userId] ?? { membership: null, payments: [] }
  return calcDiscount(account, plan, couponCode)
}

// El navegador manda SOLO el plan, el método, el código escrito y la clave de idempotencia del intento.
// El precio, descuento y fechas los decide el servidor.
export async function purchasePlan(userId, planId, method, couponCode = '', idempotencyKey = '') {
  await wait(1200)

  // Solo letras, números y guiones (8 a 64 caracteres): así tampoco se cuelan llaves raras como "__proto__".
  if (!/^[A-Za-z0-9-]{8,64}$/.test(String(idempotencyKey))) {
    throw new GymError('INVALID_REQUEST', 'No pudimos procesar tu pago. Inténtalo de nuevo.')
  }

  // Lectura y escritura final ocurren SIN ningún await en medio: eso vuelve la operación "atómica" en el mock
  // (en una base de datos real se logra con una restricción UNIQUE sobre la clave de idempotencia).
  const store = readStore()
  const account = store[userId] ?? { membership: null, payments: [], idempotency: {} }

  // Antes de las demás validaciones: si la clave ya se procesó, devolvemos el resultado original sin volver a cobrar.
  const previous = account.idempotency && Object.hasOwn(account.idempotency, idempotencyKey)
    ? account.idempotency[idempotencyKey]
    : null
  if (previous) return previous

  const plan = PLANS.find((item) => item.id === planId)
  if (!plan) throw new GymError('NOT_FOUND', 'No encontramos ese plan.')

  if (!PAYMENT_METHODS.some((item) => item.id === method)) {
    throw new GymError('INVALID_METHOD', 'Elige un método de pago.')
  }

  // El servidor vuelve a validar el cupón y recalcula: nunca confía en un monto del navegador.
  const discount = calcDiscount(account, plan, couponCode)

  // Un pago rechazado NO guarda la clave de idempotencia, así la persona puede volver a intentarlo.
  if (SIMULATE_DECLINE) {
    throw new GymError('PAYMENT_DECLINED', 'Tu pago no pudo procesarse. Prueba con otro método.')
  }

  const period = calcPeriod(account.membership, plan)

  const payment = {
    id: `pay-${Date.now()}`,
    date: toISODate(),
    planName: plan.name,
    amountCents: discount.totalCents,
    couponCode: discount.code,
    discountCents: discount.discountCents,
    method,
    status: 'paid',
  }
  const membership = { planId: plan.id, plan: plan.name, endDate: period.endDate }
  const result = { payment, membership }

  store[userId] = {
    membership,
    payments: [...account.payments, payment],
    idempotency: { ...account.idempotency, [idempotencyKey]: result },
  }
  writeStore(store)

  return result
}