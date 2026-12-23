import { ApiError } from '../api'
import { addDays, toISODate, todayISO } from '../../lib/dates'
import { centsToText, toCents } from '../../lib/money'
import { loadDb, passCode, saveDb, uuid } from './db'

// API falsa que vive en el navegador. Imita los endpoints reales (mismas rutas, mismos nombres de campos,
// mismos códigos de error) para que, cuando llegue la API de verdad, los servicios no cambien.

const DOCUMENT_TYPES = ['DNI', 'CE', 'PASAPORTE', 'OTRO']
const PAYMENT_METHODS = ['EFECTIVO', 'YAPE', 'PLIN', 'TRANSFERENCIA', 'TARJETA', 'OTRO']
const LATENCY_MS = 400

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

// Como FastAPI: 422 con un error por campo
function invalid(fields) {
  return new ApiError('INVALID_DATA', undefined, { status: 422, fields })
}

// Sin tildes y en minúsculas, para que "maria" encuentre "María"
function normalize(text) {
  return String(text ?? '')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
}

// La membresía que más tarde vence (ignorando las anuladas)
function currentMembership(socio) {
  const valid = socio.membresias.filter((item) => item.estado !== 'ANULADA')
  return valid.reduce((latest, item) => (!latest || item.fecha_fin > latest.fecha_fin ? item : latest), null)
}

// Congelamiento que está corriendo hoy (si lo hay)
function activeFreeze(db, membershipId) {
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

function toSearchItem(db, socio) {
  const current = currentMembership(socio)
  const plan = current ? db.plans.find((candidate) => candidate.id === current.plan_membresia_id) : null
  return {
    id: socio.id,
    nombres: socio.nombres,
    apellidos: socio.apellidos,
    tipo_documento: socio.tipo_documento,
    numero_documento: socio.numero_documento,
    email: socio.email,
    telefono: socio.telefono,
    fecha_vencimiento: current?.fecha_fin ?? null,
    vigente: current ? current.fecha_fin >= todayISO() : false,
    // ---- PROPUESTA al backend: campos que NO están en SocioBusquedaOut hoy ----
    // Recepción los necesita para anular y congelar (requieren el id de la membresía).
    membresia_id: current?.id ?? null,
    plan_nombre: plan?.nombre ?? null,
    congelada_hasta: current ? (activeFreeze(db, current.id)?.fecha_fin ?? null) : null,
  }
}

function money(value) {
  return Number(value).toFixed(2)
}

// ---------- GET /reception/planes ----------
function listPlans() {
  return loadDb().plans
}

// ---------- GET /reception/socios/buscar?q= ----------
function searchMembers(query) {
  const db = loadDb()
  const needle = normalize(query).trim()
  const all = db.socios

  const found = needle
    ? all.filter((socio) =>
        normalize(`${socio.nombres} ${socio.apellidos} ${socio.numero_documento} ${socio.email}`).includes(needle),
      )
    : all

  return found
    .slice()
    .sort((a, b) => a.apellidos.localeCompare(b.apellidos, 'es'))
    .slice(0, 30)
    .map((socio) => toSearchItem(db, socio))
}

// ---------- POST /reception/socios ----------
function createMember(body) {
  const db = loadDb()
  const fields = {}

  const documentType = body.tipo_documento ?? 'DNI'
  const documentNumber = String(body.numero_documento ?? '').trim()
  const firstName = String(body.nombres ?? '').trim()
  const lastName = String(body.apellidos ?? '').trim()
  const email = body.email ? String(body.email).trim().toLowerCase() : null
  const method = body.metodo_pago ?? 'YAPE'

  if (!DOCUMENT_TYPES.includes(documentType)) fields.tipo_documento = 'Tipo de documento no válido'
  if (documentNumber.length < 6 || documentNumber.length > 20) {
    fields.numero_documento = 'String should have at least 6 characters'
  }
  if (firstName.length < 2 || firstName.length > 100) fields.nombres = 'String should have at least 2 characters'
  if (lastName.length < 2 || lastName.length > 100) fields.apellidos = 'String should have at least 2 characters'
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fields.email = 'value is not a valid email address'
  if (!PAYMENT_METHODS.includes(method)) fields.metodo_pago = 'Método de pago no válido'

  const hasPlan = body.plan_membresia_id !== undefined && body.plan_membresia_id !== null
  const plan = hasPlan ? db.plans.find((candidate) => String(candidate.id) === String(body.plan_membresia_id)) : null
  if (hasPlan && !plan) fields.plan_membresia_id = 'Plan no encontrado'

  let amount = null
  if (plan) {
    amount = body.monto_pagado === undefined || body.monto_pagado === null ? Number(plan.precio) : Number(body.monto_pagado)
    if (Number.isNaN(amount) || amount < 0) fields.monto_pagado = 'Input should be greater than or equal to 0'
  }

  if (Object.keys(fields).length > 0) throw invalid(fields)

  const duplicated = db.socios.some(
    (socio) => socio.tipo_documento === documentType && socio.numero_documento === documentNumber,
  )
  if (duplicated) throw new ApiError('CONFLICT', undefined, { status: 409 })

  const id = uuid()
  let created = null
  if (plan) {
    const start = todayISO()
    created = {
      id: uuid(),
      usuario_id: id,
      plan_membresia_id: plan.id,
      fecha_inicio: start,
      fecha_fin: addDays(start, plan.duracion_dias),
      monto_pagado: money(amount),
      moneda: body.moneda ?? 'PEN',
      metodo_pago: method,
      estado: 'ACTIVA',
      motivo_anulacion: null,
      created_at: new Date().toISOString(),
    }
  }

  const socio = {
    id,
    tipo_documento: documentType,
    numero_documento: documentNumber,
    nombres: firstName,
    apellidos: lastName,
    // El contrato exige un correo en la respuesta aunque no sea obligatorio al crear (pregunta para el backend)
    email: email ?? `${documentNumber}@sin-correo.local`,
    telefono: body.telefono ? String(body.telefono).trim() : null,
    estado: 'PENDIENTE',
    membresias: created ? [created] : [],
  }
  db.socios.push(socio)
  saveDb()

  return {
    id: socio.id,
    nombres: socio.nombres,
    apellidos: socio.apellidos,
    tipo_documento: socio.tipo_documento,
    numero_documento: socio.numero_documento,
    email: socio.email,
    telefono: socio.telefono,
    estado: socio.estado,
    membresia: created,
  }
}

// ---------- Utilidades de validación ----------
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

function findMembership(db, membershipId) {
  for (const socio of db.socios) {
    const found = socio.membresias.find((item) => String(item.id) === String(membershipId))
    if (found) return found
  }
  return null
}

// ---------- POST /reception/membresias (registrar o renovar) ----------
function registerMembership(body) {
  const db = loadDb()
  const fields = {}

  const socio = db.socios.find((candidate) => candidate.id === body.usuario_id)
  const plan = db.plans.find((candidate) => String(candidate.id) === String(body.plan_membresia_id))
  const method = body.metodo_pago ?? 'YAPE'
  const start = body.fecha_inicio ?? todayISO()

  if (!plan) fields.plan_membresia_id = 'Plan no encontrado'
  else if (!plan.activo) fields.plan_membresia_id = 'Ese plan ya no está disponible'
  if (!PAYMENT_METHODS.includes(method)) fields.metodo_pago = 'Método de pago no válido'
  if (!ISO_DATE.test(start)) fields.fecha_inicio = 'Input should be a valid date'

  const amount = body.monto_pagado === undefined || body.monto_pagado === null ? Number(plan?.precio) : Number(body.monto_pagado)
  if (Number.isNaN(amount) || amount < 0) fields.monto_pagado = 'Input should be greater than or equal to 0'

  if (Object.keys(fields).length > 0) throw invalid(fields)
  if (!socio) throw new ApiError('NOT_FOUND', undefined, { status: 404 })

  const created = {
    id: uuid(),
    usuario_id: socio.id,
    plan_membresia_id: plan.id,
    fecha_inicio: start,
    fecha_fin: addDays(start, plan.duracion_dias),
    monto_pagado: money(amount),
    moneda: body.moneda ?? 'PEN',
    metodo_pago: method,
    estado: 'ACTIVA',
    motivo_anulacion: null,
    created_at: new Date().toISOString(),
  }
  socio.membresias.push(created)
  saveDb()
  return created
}

// ---------- PATCH /reception/membresias/{id}/anular ----------
function cancelMembership(membershipId, body) {
  const db = loadDb()
  const reason = String(body.motivo_anulacion ?? '').trim()
  if (reason.length < 3 || reason.length > 255) {
    throw invalid({ motivo_anulacion: 'String should have at least 3 characters' })
  }

  const membership = findMembership(db, membershipId)
  if (!membership) throw new ApiError('NOT_FOUND', undefined, { status: 404 })
  if (membership.estado === 'ANULADA') throw new ApiError('CONFLICT', undefined, { status: 409 })

  membership.estado = 'ANULADA'
  membership.motivo_anulacion = reason
  saveDb()
  return membership
}

// ---------- POST /reception/membresias/{id}/congelar ----------
const MAX_FREEZE_DAYS_PER_YEAR = 90 // SUPOSICIÓN: el contrato guarda "anio" y limita a 90 días; falta confirmar la regla

function freezeMembership(membershipId, body) {
  const db = loadDb()
  const days = Number(body.dias)
  const start = body.fecha_inicio ?? todayISO()

  const fields = {}
  if (!Number.isInteger(days) || days < 1 || days > 90) fields.dias = 'Input should be between 1 and 90'
  if (!ISO_DATE.test(start)) fields.fecha_inicio = 'Input should be a valid date'
  if (Object.keys(fields).length > 0) throw invalid(fields)

  const membership = findMembership(db, membershipId)
  if (!membership) throw new ApiError('NOT_FOUND', undefined, { status: 404 })
  if (membership.estado === 'ANULADA' || membership.fecha_fin < todayISO()) {
    throw new ApiError('CONFLICT', undefined, { status: 409 })
  }

  const year = Number(start.slice(0, 4))
  const usedDays = db.congelamientos
    .filter((freeze) => freeze.usuario_id === membership.usuario_id && freeze.anio === year && freeze.estado === 'ACTIVO')
    .reduce((total, freeze) => total + freeze.dias, 0)
  const end = addDays(start, days)
  const overlaps = db.congelamientos.some(
    (freeze) =>
      freeze.membresia_id === membership.id && freeze.estado === 'ACTIVO' && freeze.fecha_inicio <= end && freeze.fecha_fin >= start,
  )
  if (overlaps || usedDays + days > MAX_FREEZE_DAYS_PER_YEAR) throw new ApiError('CONFLICT', undefined, { status: 409 })

  const freeze = {
    id: uuid(),
    membresia_id: membership.id,
    usuario_id: membership.usuario_id,
    anio: year,
    dias: days,
    fecha_inicio: start,
    fecha_fin: end,
    estado: 'ACTIVO',
    created_at: new Date().toISOString(),
  }
  db.congelamientos.push(freeze)
  membership.fecha_fin = addDays(membership.fecha_fin, days) // SUPOSICIÓN: congelar alarga el vencimiento
  saveDb()
  return freeze
}

// ---------- POST/GET /reception/pases-diarios ----------
function createDayPass(body) {
  const db = loadDb()
  const fields = {}
  const name = String(body.nombre_visitante ?? '').trim()
  const method = body.metodo_pago ?? 'EFECTIVO'
  const amount = Number(body.monto_pagado)

  if (name.length < 2 || name.length > 120) fields.nombre_visitante = 'String should have at least 2 characters'
  if (body.monto_pagado === undefined || body.monto_pagado === null || Number.isNaN(amount) || amount < 0) {
    fields.monto_pagado = 'Input should be greater than or equal to 0'
  }
  if (!PAYMENT_METHODS.includes(method)) fields.metodo_pago = 'Método de pago no válido'
  if (Object.keys(fields).length > 0) throw invalid(fields)

  const today = todayISO()
  const number = db.pases.filter((pass) => pass.fecha === today).length + 1
  const pass = {
    id: db.pases.reduce((max, item) => Math.max(max, item.id), 0) + 1,
    codigo: passCode(today, number),
    nombre_visitante: name,
    monto_pagado: money(amount),
    moneda: body.moneda ?? 'PEN',
    metodo_pago: method,
    estado: 'ACTIVO',
    fecha: today,
    created_at: new Date().toISOString(),
  }
  db.pases.push(pass)
  saveDb()
  return pass
}

function listDayPasses(limit) {
  return loadDb()
    .pases.slice()
    .sort((a, b) => b.id - a.id)
    .slice(0, limit)
}

// ---------- Caja del día ----------
// Una fecha válida de verdad: "2026-99-99" tiene la forma correcta pero no existe
function isRealDate(text) {
  if (!ISO_DATE.test(text)) return false
  const [year, month, day] = text.split('-').map(Number)
  return toISODate(new Date(year, month - 1, day)) === text
}

// Todos los cobros de una fecha: membresías (por el día en que se registró el pago) y pases diarios.
// SUPOSICIÓN: las membresías ANULADAS no suman (se asume que se devolvió el dinero). Falta confirmarlo.
function paymentsOf(db, date) {
  const memberships = db.socios
    .flatMap((socio) => socio.membresias)
    .filter((item) => item.estado !== 'ANULADA' && toISODate(new Date(item.created_at)) === date)
    .map((item) => ({ method: item.metodo_pago, cents: toCents(item.monto_pagado) }))

  const passes = db.pases
    .filter((pass) => pass.fecha === date && pass.estado !== 'ANULADO')
    .map((pass) => ({ method: pass.metodo_pago, cents: toCents(pass.monto_pagado) }))

  return { memberships, passes }
}

function summarizeCash(db, date) {
  const { memberships, passes } = paymentsOf(db, date)
  const all = [...memberships, ...passes]

  // SUPOSICIÓN: "efectivo esperado" = solo lo cobrado en EFECTIVO (no hay fondo inicial en caja)
  const cash = all.filter((payment) => payment.method === 'EFECTIVO').reduce((total, payment) => total + payment.cents, 0)
  const total = all.reduce((sum, payment) => sum + payment.cents, 0)

  const byMethod = new Map()
  for (const payment of all) {
    const current = byMethod.get(payment.method) ?? { cents: 0, count: 0 }
    byMethod.set(payment.method, { cents: current.cents + payment.cents, count: current.count + 1 })
  }

  return {
    cashCents: cash,
    digitalCents: total - cash,
    totalCents: total,
    membershipCount: memberships.length,
    passCount: passes.length,
    breakdown: [...byMethod.entries()]
      .sort((a, b) => b[1].cents - a[1].cents)
      .map(([method, value]) => ({ metodo_pago: method, total: centsToText(value.cents), cantidad: value.count })),
  }
}

// ---------- GET /reception/caja/resumen?fecha= ----------
function cashSummary(date) {
  const db = loadDb()
  const day = date || todayISO()
  if (!isRealDate(day)) throw invalid({ fecha: 'Input should be a valid date' })

  const summary = summarizeCash(db, day)
  return {
    fecha: day,
    efectivo_esperado: centsToText(summary.cashCents),
    total_digital: centsToText(summary.digitalCents),
    total_general: centsToText(summary.totalCents),
    cantidad_membresias: summary.membershipCount,
    cantidad_pases_diarios: summary.passCount,
    ya_cerrada: db.cierres.some((closing) => closing.fecha === day),
    desglose_por_metodo: summary.breakdown,
  }
}

// ---------- POST /reception/caja/cierre ----------
// SUPOSICIÓN: un solo cierre por día (el segundo da 409) y no se puede deshacer.
function closeCash(body) {
  const db = loadDb()
  const fields = {}
  const day = body.fecha || todayISO()
  const counted = toCents(body.efectivo_contado ?? '')
  const note = body.observacion ? String(body.observacion).trim() : null

  if (!isRealDate(day)) fields.fecha = 'Input should be a valid date'
  if (Number.isNaN(counted) || counted < 0) fields.efectivo_contado = 'Input should be greater than or equal to 0'
  if (note && note.length > 500) fields.observacion = 'String should have at most 500 characters'
  if (Object.keys(fields).length > 0) throw invalid(fields)

  if (db.cierres.some((closing) => closing.fecha === day)) throw new ApiError('CONFLICT', undefined, { status: 409 })

  const summary = summarizeCash(db, day)
  const closing = {
    id: uuid(),
    fecha: day,
    efectivo_esperado: centsToText(summary.cashCents),
    efectivo_contado: centsToText(counted),
    diferencia: centsToText(counted - summary.cashCents), // negativo = faltó dinero; positivo = sobró
    total_digital: centsToText(summary.digitalCents),
    observacion: note || null,
    created_at: new Date().toISOString(),
  }
  db.cierres.push(closing)
  saveDb()
  return closing
}

// ---------- GET /reception/caja/cierres?limite= ----------
function listClosings(limit) {
  return loadDb()
    .cierres.slice()
    .sort((a, b) => (a.fecha === b.fecha ? b.created_at.localeCompare(a.created_at) : b.fecha.localeCompare(a.fecha)))
    .slice(0, limit)
}

// ---------- Tabla de rutas ----------
// Rutas con un id dentro: devuelven el id si coinciden, o null si no
function cancelMatch(route) {
  return route.match(/^PATCH \/reception\/membresias\/([^/]+)\/anular$/)?.[1] ?? null
}

function freezeMatch(route) {
  return route.match(/^POST \/reception\/membresias\/([^/]+)\/congelar$/)?.[1] ?? null
}

export async function mockRequest(endpoint, { method = 'GET', body } = {}) {
  await wait(LATENCY_MS)

  const url = new URL(endpoint, 'http://mock.local')
  const route = `${method} ${url.pathname}`

  let result
  if (route === 'GET /reception/planes') result = listPlans()
  else if (route === 'GET /reception/socios/buscar') result = searchMembers(url.searchParams.get('q') ?? '')
  else if (route === 'POST /reception/socios') result = createMember(body ?? {})
  else if (route === 'POST /reception/membresias') result = registerMembership(body ?? {})
  else if (route === 'GET /reception/pases-diarios') result = listDayPasses(Number(url.searchParams.get('limite') ?? 30))
  else if (route === 'POST /reception/pases-diarios') result = createDayPass(body ?? {})
  else if (cancelMatch(route)) result = cancelMembership(cancelMatch(route), body ?? {})
  else if (freezeMatch(route)) result = freezeMembership(freezeMatch(route), body ?? {})
  else if (route === 'GET /reception/caja/resumen') result = cashSummary(url.searchParams.get('fecha') ?? '')
  else if (route === 'POST /reception/caja/cierre') result = closeCash(body ?? {})
  else if (route === 'GET /reception/caja/cierres') result = listClosings(Number(url.searchParams.get('limite') ?? 10))
  else throw new ApiError('NOT_FOUND', undefined, { status: 404 })

  // Como pasaría por la red: el cliente recibe una COPIA, no los objetos internos
  return structuredClone(result)
}
