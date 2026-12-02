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

// El navegador manda SOLO el plan y el método. El precio y las fechas los decide el servidor.
export async function purchasePlan(userId, planId, method) {
  await wait(1200)

  const plan = PLANS.find((item) => item.id === planId)
  if (!plan) throw new GymError('NOT_FOUND', 'No encontramos ese plan.')

  if (!PAYMENT_METHODS.some((item) => item.id === method)) {
    throw new GymError('INVALID_METHOD', 'Elige un método de pago.')
  }

  if (SIMULATE_DECLINE) {
    throw new GymError('PAYMENT_DECLINED', 'Tu pago no pudo procesarse. Prueba con otro método.')
  }

  const store = readStore()
  const account = store[userId] ?? { membership: null, payments: [] }
  const period = calcPeriod(account.membership, plan)

  const payment = {
    id: `pay-${Date.now()}`,
    date: toISODate(),
    planName: plan.name,
    amountCents: plan.priceCents,
    method,
    status: 'paid',
  }
  const membership = { planId: plan.id, plan: plan.name, endDate: period.endDate }

  store[userId] = { membership, payments: [...account.payments, payment] }
  writeStore(store)

  return { payment, membership }
}