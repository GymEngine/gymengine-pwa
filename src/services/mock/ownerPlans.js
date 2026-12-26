import { ApiError } from '../api'
import { todayISO } from '../../lib/dates'
import { toCents } from '../../lib/money'
import { loadDb, saveDb } from './db'
import { currentMembership, invalid, NOT_HANDLED, normalize } from './helpers'

// Rutas simuladas del Dueño sobre los planes. Las tres son PROPUESTAS: el contrato solo tiene GET /reception/planes.
//  - GET   /owner/planes        todos los planes (activos e inactivos) con cuántos socios vigentes tiene cada uno
//  - POST  /owner/planes        crea un plan
//  - PATCH /owner/planes/{id}   cambia el precio y/o lo activa o desactiva
// Cambiar el precio NO toca las membresías ya vendidas (guardan lo que pagó cada socio).

const MAX_DAYS = 730 // SUPOSICIÓN: un plan dura entre 1 día y 2 años
const MAX_PRICE_CENTS = 9999999 // SUPOSICIÓN: hasta S/ 99 999,99

function toPlanOut(db, plan) {
  const today = todayISO()
  const activeMembers = db.socios.filter((socio) => {
    const current = currentMembership(socio)
    return current !== null && current.plan_membresia_id === plan.id && current.fecha_fin >= today
  }).length
  return { ...plan, socios_vigentes: activeMembers }
}

function priceError(value) {
  const cents = toCents(String(value ?? ''))
  if (Number.isNaN(cents) || cents <= 0) return 'Input should be greater than 0'
  if (cents > MAX_PRICE_CENTS) return 'Input should be less than or equal to 99999.99'
  return ''
}

function listPlans() {
  const db = loadDb()
  return db.plans
    .slice()
    .sort((a, b) => Number(b.activo) - Number(a.activo) || a.id - b.id)
    .map((plan) => toPlanOut(db, plan))
}

function createPlan(body) {
  const db = loadDb()
  const name = String(body.nombre ?? '').trim()
  const days = Number(body.duracion_dias)
  const fields = {}

  if (name.length < 2 || name.length > 60) fields.nombre = 'String should have at least 2 characters'
  if (!Number.isInteger(days) || days < 1 || days > MAX_DAYS) fields.duracion_dias = `Input should be between 1 and ${MAX_DAYS}`
  const priceMessage = priceError(body.precio)
  if (priceMessage) fields.precio = priceMessage
  if (Object.keys(fields).length > 0) throw invalid(fields)

  if (db.plans.some((plan) => normalize(plan.nombre) === normalize(name))) throw new ApiError('CONFLICT', undefined, { status: 409 })

  const plan = {
    id: Math.max(0, ...db.plans.map((item) => item.id)) + 1,
    nombre: name,
    duracion_dias: days,
    precio: (toCents(body.precio) / 100).toFixed(2),
    activo: true,
  }
  db.plans.push(plan)
  saveDb()
  return toPlanOut(db, plan)
}

function updatePlan(planId, body) {
  const db = loadDb()
  const plan = db.plans.find((candidate) => String(candidate.id) === String(planId))
  if (!plan) throw new ApiError('NOT_FOUND', undefined, { status: 404 })

  const fields = {}
  const hasPrice = body.precio !== undefined
  const hasActive = body.activo !== undefined
  if (!hasPrice && !hasActive) fields.precio = 'Indica qué cambiar'
  if (hasPrice) {
    const message = priceError(body.precio)
    if (message) fields.precio = message
  }
  if (hasActive && typeof body.activo !== 'boolean') fields.activo = 'Input should be a valid boolean'
  if (Object.keys(fields).length > 0) throw invalid(fields)

  if (hasPrice) plan.precio = (toCents(body.precio) / 100).toFixed(2)
  if (hasActive) plan.activo = body.activo
  saveDb()
  return toPlanOut(db, plan)
}

export function handleOwnerPlansRoute(route, body) {
  if (route === 'GET /owner/planes') return listPlans()
  if (route === 'POST /owner/planes') return createPlan(body)
  const planId = route.match(/^PATCH \/owner\/planes\/([^/]+)$/)?.[1]
  if (planId) return updatePlan(decodeURIComponent(planId), body)
  return NOT_HANDLED
}
