import { ApiError } from '../api'
import { addDays, todayISO } from '../../lib/dates'
import { loadDb, saveDb, uuid } from './db'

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

function toSearchItem(socio) {
  const current = currentMembership(socio)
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
  const needle = normalize(query).trim()
  const all = loadDb().socios

  const found = needle
    ? all.filter((socio) =>
        normalize(`${socio.nombres} ${socio.apellidos} ${socio.numero_documento} ${socio.email}`).includes(needle),
      )
    : all

  return found
    .slice()
    .sort((a, b) => a.apellidos.localeCompare(b.apellidos, 'es'))
    .slice(0, 30)
    .map(toSearchItem)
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

// ---------- Tabla de rutas ----------
export async function mockRequest(endpoint, { method = 'GET', body } = {}) {
  await wait(LATENCY_MS)

  const url = new URL(endpoint, 'http://mock.local')
  const route = `${method} ${url.pathname}`

  let result
  if (route === 'GET /reception/planes') result = listPlans()
  else if (route === 'GET /reception/socios/buscar') result = searchMembers(url.searchParams.get('q') ?? '')
  else if (route === 'POST /reception/socios') result = createMember(body ?? {})
  else throw new ApiError('NOT_FOUND', undefined, { status: 404 })

  // Como pasaría por la red: el cliente recibe una COPIA, no los objetos internos
  return structuredClone(result)
}
