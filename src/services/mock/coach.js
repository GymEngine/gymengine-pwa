import { ApiError } from '../api'
import { addDays, todayISO } from '../../lib/dates'
import { COACH_ID, loadDb, saveDb, uuid } from './db'
import { activeFreeze, currentMembership, invalid, isRealDate, normalize } from './helpers'

// Rutas simuladas del Coach. TODAS son PROPUESTAS: el contrato actual de la API no tiene endpoints de Coach.
// SUPOSICIÓN: aquí "mis socios" son los que tienen entrenador_id = COACH_ID, sea quien sea el coach que inició sesión.
// La API real lo sacará del token.

export const NOT_HANDLED = Symbol('not-handled')

function visitsOf(db, userId) {
  return db.asistencias
    .filter((visit) => visit.usuario_id === userId)
    .sort((a, b) => (a.fecha === b.fecha ? b.hora.localeCompare(a.hora) : b.fecha.localeCompare(a.fecha)))
}

function toCoachItem(db, socio) {
  const current = currentMembership(socio)
  const visits = visitsOf(db, socio.id)
  const weekStart = addDays(todayISO(), -6) // los últimos 7 días, contando hoy
  return {
    id: socio.id,
    nombres: socio.nombres,
    apellidos: socio.apellidos,
    numero_documento: socio.numero_documento,
    telefono: socio.telefono,
    objetivo: socio.objetivo,
    fecha_vencimiento: current?.fecha_fin ?? null,
    vigente: current ? current.fecha_fin >= todayISO() : false,
    congelada_hasta: current ? (activeFreeze(db, current.id)?.fecha_fin ?? null) : null,
    ultima_asistencia: visits[0]?.fecha ?? null,
    visitas_7_dias: visits.filter((visit) => visit.fecha >= weekStart).length,
  }
}

// Un socio solo es "visible" para el coach si es suyo: si no, para él no existe (404, no 403)
function findMine(db, memberId) {
  const socio = db.socios.find((candidate) => candidate.id === memberId && candidate.entrenador_id === COACH_ID)
  if (!socio) throw new ApiError('NOT_FOUND', undefined, { status: 404 })
  return socio
}

// ---------- GET /coach/socios?q= ----------
function listMembers(query) {
  const db = loadDb()
  const needle = normalize(query).trim()

  return db.socios
    .filter((socio) => socio.entrenador_id === COACH_ID)
    .filter((socio) => !needle || normalize(`${socio.nombres} ${socio.apellidos} ${socio.numero_documento}`).includes(needle))
    .sort((a, b) => a.apellidos.localeCompare(b.apellidos, 'es'))
    .map((socio) => toCoachItem(db, socio))
}

// ---------- GET /coach/socios/{id} ----------
function memberDetail(memberId) {
  const db = loadDb()
  const socio = findMine(db, memberId)
  const current = currentMembership(socio)
  const plan = current ? db.plans.find((candidate) => candidate.id === current.plan_membresia_id) : null

  return {
    ...toCoachItem(db, socio),
    tipo_documento: socio.tipo_documento,
    email: socio.email,
    membresia: current
      ? { plan_nombre: plan?.nombre ?? null, fecha_inicio: current.fecha_inicio, fecha_fin: current.fecha_fin, estado: current.estado }
      : null,
    medidas: socio.medidas.slice().sort((a, b) => a.fecha.localeCompare(b.fecha)),
    asistencias_recientes: visitsOf(db, socio.id)
      .slice(0, 5)
      .map((visit) => ({ fecha: visit.fecha, hora: visit.hora })),
    notas: db.notas_coach
      .filter((note) => note.usuario_id === socio.id)
      .sort((a, b) => b.created_at.localeCompare(a.created_at)),
  }
}

// ---------- POST /coach/socios/{id}/notas ----------
function addNote(memberId, body) {
  const db = loadDb()
  const socio = findMine(db, memberId)

  const text = String(body.texto ?? '').trim()
  if (text.length < 3 || text.length > 500) throw invalid({ texto: 'String should have at least 3 characters' })

  const note = { id: uuid(), usuario_id: socio.id, texto: text, created_at: new Date().toISOString() }
  db.notas_coach.push(note)
  saveDb()
  return note
}

// ---------- GET /coach/asistencia?fecha= ----------
// Asistencia de TODO el gimnasio ese día; "es_mio" marca a los socios de este coach.
function attendanceOfDay(date) {
  const db = loadDb()
  const day = date || todayISO()
  if (!isRealDate(day)) throw invalid({ fecha: 'Input should be a valid date' })

  const items = db.asistencias
    .filter((visit) => visit.fecha === day)
    .sort((a, b) => a.hora.localeCompare(b.hora))
    .map((visit) => {
      const socio = db.socios.find((candidate) => candidate.id === visit.usuario_id)
      return {
        usuario_id: visit.usuario_id,
        nombres: socio.nombres,
        apellidos: socio.apellidos,
        hora: visit.hora,
        es_mio: socio.entrenador_id === COACH_ID,
      }
    })

  return { fecha: day, total: items.length, items }
}

// ---------- Tabla de rutas del Coach ----------
// Devuelve el resultado, o NOT_HANDLED si la ruta no es de este módulo (el router sigue buscando)
export function handleCoachRoute(route, url, body) {
  if (route === 'GET /coach/socios') return listMembers(url.searchParams.get('q') ?? '')
  if (route === 'GET /coach/asistencia') return attendanceOfDay(url.searchParams.get('fecha') ?? '')

  const detailId = route.match(/^GET \/coach\/socios\/([^/]+)$/)?.[1]
  if (detailId) return memberDetail(decodeURIComponent(detailId))

  const noteId = route.match(/^POST \/coach\/socios\/([^/]+)\/notas$/)?.[1]
  if (noteId) return addNote(decodeURIComponent(noteId), body)

  return NOT_HANDLED
}
