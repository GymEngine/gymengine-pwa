import { ApiError } from '../api'
import { loadDb, saveDb, uuid } from './db'
import { invalid, NOT_HANDLED, toSearchItem } from './helpers'

// Rutas simuladas del Dueño sobre su personal (coaches y recepcionistas). Todas son PROPUESTAS: el contrato solo tiene
// /auth/activar-cuenta (la persona crea su propia contraseña) y nada para gestionar cuentas del personal.
//  - GET    /owner/personal                    lista (trae todo: el personal es poco; la pantalla filtra)
//  - GET    /owner/personal/{id}               ficha (+ los socios asignados si es coach)
//  - POST   /owner/personal                    alta (queda PENDIENTE hasta que la persona active su cuenta)
//  - PATCH  /owner/personal/{id}               cambiar rol y/o activar o desactivar el acceso
//  - POST   /owner/personal/{id}/socios        asignar un socio a un coach
//  - DELETE /owner/personal/{id}/socios/{socio} quitarle un socio
// El Dueño NUNCA ve ni define contraseñas. Lo que el contrato no dice está marcado como SUPOSICIÓN.

const ROLES = ['TRAINER', 'RECEPTIONIST']
const DOCUMENT_TYPES = ['DNI', 'CE', 'PASAPORTE', 'OTRO']

// El estado se deduce de dos datos guardados (activo y activada): no se guarda por separado
function stateOf(person) {
  if (!person.activo) return 'INACTIVO'
  return person.activada ? 'ACTIVO' : 'PENDIENTE'
}

const assignedTo = (db, person) => db.socios.filter((socio) => socio.entrenador_id != null && String(socio.entrenador_id) === String(person.id))

function toStaffOut(db, person) {
  return {
    id: person.id,
    tipo_documento: person.tipo_documento,
    numero_documento: person.numero_documento,
    nombres: person.nombres,
    apellidos: person.apellidos,
    email: person.email,
    telefono: person.telefono,
    rol: person.rol,
    estado: stateOf(person),
    socios_asignados: person.rol === 'TRAINER' ? assignedTo(db, person).length : null,
  }
}

function findPerson(db, personId) {
  const person = db.personal.find((candidate) => String(candidate.id) === String(personId))
  if (!person) throw new ApiError('NOT_FOUND', undefined, { status: 404 })
  return person
}

// ---------- GET /owner/personal ----------
function listStaff() {
  const db = loadDb()
  return db.personal.slice().sort((a, b) => a.apellidos.localeCompare(b.apellidos, 'es')).map((person) => toStaffOut(db, person))
}

// ---------- GET /owner/personal/{id} ----------
function staffDetail(personId) {
  const db = loadDb()
  const person = findPerson(db, personId)
  const members = assignedTo(db, person).sort((a, b) => a.apellidos.localeCompare(b.apellidos, 'es'))
  return { persona: toStaffOut(db, person), socios: members.map((socio) => toSearchItem(db, socio)) }
}

// ---------- POST /owner/personal ----------
function createStaff(body) {
  const db = loadDb()
  const fields = {}

  const documentType = body.tipo_documento ?? 'DNI'
  const documentNumber = String(body.numero_documento ?? '').trim()
  const firstName = String(body.nombres ?? '').trim()
  const lastName = String(body.apellidos ?? '').trim()
  const email = String(body.email ?? '').trim().toLowerCase()

  if (!DOCUMENT_TYPES.includes(documentType)) fields.tipo_documento = 'Tipo de documento no válido'
  if (documentNumber.length < 6 || documentNumber.length > 20) fields.numero_documento = 'String should have at least 6 characters'
  if (firstName.length < 2 || firstName.length > 100) fields.nombres = 'String should have at least 2 characters'
  if (lastName.length < 2 || lastName.length > 100) fields.apellidos = 'String should have at least 2 characters'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fields.email = 'value is not a valid email address'
  if (!ROLES.includes(body.rol)) fields.rol = 'Rol no válido'
  if (Object.keys(fields).length > 0) throw invalid(fields)

  // SUPOSICIÓN: el documento y el correo no pueden repetirse entre el personal
  const duplicated = db.personal.some(
    (person) => (person.tipo_documento === documentType && person.numero_documento === documentNumber) || person.email.toLowerCase() === email,
  )
  if (duplicated) throw new ApiError('CONFLICT', undefined, { status: 409 })

  const person = {
    id: uuid(),
    tipo_documento: documentType,
    numero_documento: documentNumber,
    nombres: firstName,
    apellidos: lastName,
    email,
    telefono: body.telefono ? String(body.telefono).trim() : null,
    rol: body.rol,
    activo: true,
    activada: false, // pendiente: la persona crea su contraseña en "Activar cuenta"
    created_at: new Date().toISOString(),
  }
  db.personal.push(person)
  saveDb()
  return toStaffOut(db, person)
}

// ---------- PATCH /owner/personal/{id} ----------
// SUPOSICIÓN: no se puede quitar el rol de coach ni desactivar a un coach que todavía tiene socios asignados (409): primero se reasignan.
function updateStaff(personId, body) {
  const db = loadDb()
  const person = findPerson(db, personId)

  const hasRole = body.rol !== undefined
  const hasActive = body.activo !== undefined
  const fields = {}
  if (!hasRole && !hasActive) fields.rol = 'Indica qué cambiar'
  if (hasRole && !ROLES.includes(body.rol)) fields.rol = 'Rol no válido'
  if (hasActive && typeof body.activo !== 'boolean') fields.activo = 'Input should be a valid boolean'
  if (Object.keys(fields).length > 0) throw invalid(fields)

  const losesTrainerWork = (hasRole && person.rol === 'TRAINER' && body.rol !== 'TRAINER') || (hasActive && body.activo === false)
  if (person.rol === 'TRAINER' && losesTrainerWork && assignedTo(db, person).length > 0) {
    throw new ApiError('CONFLICT', undefined, { status: 409 })
  }

  if (hasRole) person.rol = body.rol
  if (hasActive) person.activo = body.activo
  saveDb()
  return toStaffOut(db, person)
}

// ---------- POST /owner/personal/{id}/socios ----------
// Solo se asigna a un coach con acceso. Si el socio ya tenía otro coach, pasa a este.
function assignMember(personId, body) {
  const db = loadDb()
  const person = findPerson(db, personId)
  const socio = db.socios.find((candidate) => String(candidate.id) === String(body.socio_id))
  if (!socio) throw new ApiError('NOT_FOUND', undefined, { status: 404 })
  if (person.rol !== 'TRAINER' || !person.activo) throw new ApiError('CONFLICT', undefined, { status: 409 })

  socio.entrenador_id = person.id
  saveDb()
  return { socio_id: socio.id, entrenador_id: person.id }
}

// ---------- DELETE /owner/personal/{id}/socios/{socio} ----------
function unassignMember(personId, memberId) {
  const db = loadDb()
  const person = findPerson(db, personId)
  const socio = db.socios.find(
    (candidate) => String(candidate.id) === String(memberId) && candidate.entrenador_id != null && String(candidate.entrenador_id) === String(person.id),
  )
  if (!socio) throw new ApiError('NOT_FOUND', undefined, { status: 404 })

  socio.entrenador_id = null
  saveDb()
  return null // 204: sin contenido
}

// ---------- Tabla de rutas ----------
export function handleOwnerStaffRoute(route, body) {
  if (route === 'GET /owner/personal') return listStaff()
  if (route === 'POST /owner/personal') return createStaff(body)

  const detail = route.match(/^GET \/owner\/personal\/([^/]+)$/)?.[1]
  if (detail) return staffDetail(decodeURIComponent(detail))
  const patch = route.match(/^PATCH \/owner\/personal\/([^/]+)$/)?.[1]
  if (patch) return updateStaff(decodeURIComponent(patch), body)
  const assign = route.match(/^POST \/owner\/personal\/([^/]+)\/socios$/)?.[1]
  if (assign) return assignMember(decodeURIComponent(assign), body)
  const unassign = route.match(/^DELETE \/owner\/personal\/([^/]+)\/socios\/([^/]+)$/)
  if (unassign) return unassignMember(decodeURIComponent(unassign[1]), decodeURIComponent(unassign[2]))

  return NOT_HANDLED
}
