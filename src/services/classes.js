// SERVICIO TEMPORAL: simula el backend de clases y reservas.
// Las reservas se guardan en localStorage solo para que sobrevivan a recargar;
// con FastAPI vivirán en la base de datos.

import { getMembership } from './gym'
import { daysUntil, parseDate, toISODate, addDays } from '../lib/dates'

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

const STORAGE_KEY = 'gym-reservations'
const CANCEL_LIMIT_HOURS = 2
// Valor de ejemplo: con el backend real dependerá del plan del socio
const WEEKLY_LIMIT = 3
// SOLO PARA PRUEBAS: pon un tipo de clase (por ejemplo 'yoga') para simular que, justo cuando
// el socio toca "Reservar", otra persona toma el último cupo. Déjalo en null para desactivarlo.
const SIMULATE_RACE_TYPE = null
// Sesiones donde "otra persona" ya tomó el último cupo (solo vive mientras la página está abierta)
const racedSessionIds = new Set()

export const CLASS_TYPES = [
  { key: 'spinning', name: 'Spinning' },
  { key: 'yoga', name: 'Yoga' },
  { key: 'funcional', name: 'Funcional' },
  { key: 'zumba', name: 'Zumba' },
  { key: 'box', name: 'Box' },
]

// Plantillas semanales. weekdays: 0 = domingo ... 6 = sábado
// booked = personas que YA reservaron (sin contar al usuario actual)
const TEMPLATES = [
  {
    type: 'spinning', hour: 7, minute: 0, instructor: 'Carla Ruiz', capacity: 12, booked: 8,
    durationMin: 45, weekdays: [0, 1, 2, 3, 4, 5, 6],
    description: 'Pedaleo por intervalos con música. Cardio intenso para quemar calorías y ganar resistencia.',
  },
  {
    type: 'yoga', hour: 9, minute: 0, instructor: 'Mateo Salas', capacity: 15, booked: 6,
    durationMin: 60, weekdays: [0, 1, 2, 3, 4, 5, 6],
    description: 'Posturas y respiración para ganar flexibilidad, equilibrio y calma. Apto para principiantes.',
  },
  {
    type: 'funcional', hour: 18, minute: 0, instructor: 'Diego Paredes', capacity: 10, booked: 10,
    durationMin: 50, weekdays: [1, 3, 5],
    description: 'Circuitos con peso corporal, kettlebells y cuerdas. Trabaja todo el cuerpo.',
  },
  {
    type: 'zumba', hour: 19, minute: 30, instructor: 'Lucía Torres', capacity: 20, booked: 14,
    durationMin: 55, weekdays: [2, 4, 6],
    description: 'Baile fitness con ritmos latinos. Diversión y cardio sin darte cuenta.',
  },
  {
    type: 'box', hour: 20, minute: 0, instructor: 'Andrés Vega', capacity: 8, booked: 5,
    durationMin: 60, weekdays: [1, 2, 3, 4, 5],
    description: 'Técnica de golpeo y combinaciones sobre saco. Fuerza, coordinación y descarga de estrés.',
  },
]

export class ReservationError extends Error {
  constructor(code, message) {
    super(message)
    this.name = 'ReservationError'
    this.code = code
  }
}

// ---------- Datos (el "servidor") ----------

// El id de una sesión es '2026-11-13-spinning' (fecha + tipo)
function buildSession(id) {
  const match = /^(\d{4}-\d{2}-\d{2})-([a-z]+)$/.exec(id)
  if (!match) return null

  const [, date, type] = match
  const template = TEMPLATES.find((item) => item.type === type)
  const day = parseDate(date)
  if (!template || toISODate(day) !== date || !template.weekdays.includes(day.getDay())) {
    return null
  }

  const startsAt = new Date(day.getFullYear(), day.getMonth(), day.getDate(), template.hour, template.minute)
  const typeInfo = CLASS_TYPES.find((item) => item.key === type)

  return {
    id,
    type,
    name: typeInfo.name,
    instructor: template.instructor,
    description: template.description,
    durationMin: template.durationMin,
    capacity: template.capacity,
    booked: racedSessionIds.has(id) ? template.capacity : template.booked,
    startsAt: startsAt.toISOString(),
  }
}

function seedStore() {
  const today = toISODate()
  return {
    1: {
      reserved: [`${addDays(today, 1)}-spinning`, `${addDays(today, -2)}-yoga`, `${addDays(today, -5)}-spinning`],
      waitlist: [],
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

function getUserEntry(store, userId) {
  return store[userId] ?? { reserved: [], waitlist: [] }
}

// Convierte una sesión "cruda" en lo que ve ESTE usuario
function toUserSession(session, entry) {
  const status = entry.reserved.includes(session.id)
    ? 'reserved'
    : entry.waitlist.includes(session.id)
      ? 'waitlist'
      : 'none'

  const taken = session.booked + (status === 'reserved' ? 1 : 0)
  const spotsLeft = Math.max(session.capacity - taken, 0)

  return {
    ...session,
    status,
    spotsLeft,
    isFull: spotsLeft === 0,
    hasStarted: new Date(session.startsAt) <= new Date(),
  }
}

// ---------- Consultas ----------

export async function getSessions(userId, date, type = 'todas') {
  await wait(500)

  const entry = getUserEntry(readStore(), userId)

  return TEMPLATES.map((template) => buildSession(`${date}-${template.type}`))
    .filter((session) => session !== null)
    .filter((session) => type === 'todas' || session.type === type)
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt))
    .map((session) => toUserSession(session, entry))
}

export async function getSession(userId, id) {
  await wait(400)

  const session = buildSession(id)
  if (!session) throw new ReservationError('NOT_FOUND', 'No encontramos esta clase.')

  return toUserSession(session, getUserEntry(readStore(), userId))
}

export async function getMyReservations(userId) {
  await wait(500)

  const entry = getUserEntry(readStore(), userId)
  const now = new Date()

  const all = [...entry.reserved, ...entry.waitlist]
    .map((id) => buildSession(id))
    .filter((session) => session !== null)
    .map((session) => toUserSession(session, entry))

  const upcoming = all
    .filter((session) => new Date(session.startsAt) > now)
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt))
  const history = all
    .filter((session) => new Date(session.startsAt) <= now)
    .sort((a, b) => b.startsAt.localeCompare(a.startsAt))

  return { upcoming, history }
}

export async function getNextReservation(userId) {
  const { upcoming } = await getMyReservations(userId)
  return upcoming.find((session) => session.status === 'reserved') ?? null
}

// Dos sesiones se solapan si una empieza antes de que la otra termine
function overlaps(a, b) {
  const aStart = new Date(a.startsAt).getTime()
  const aEnd = aStart + a.durationMin * 60 * 1000
  const bStart = new Date(b.startsAt).getTime()
  const bEnd = bStart + b.durationMin * 60 * 1000
  return aStart < bEnd && bStart < aEnd
}

// Lunes de la semana de una sesión ('YYYY-MM-DD'). Las semanas van de lunes a domingo.
function weekStartOf(isoDateTime) {
  const day = new Date(isoDateTime)
  const daysSinceMonday = (day.getDay() + 6) % 7
  return addDays(toISODate(day), -daysSinceMonday)
}

// ---------- Acciones (aquí el "servidor" aplica las reglas) ----------

export async function reserveSession(userId, id) {
  await wait(700)

  const session = buildSession(id)
  if (!session) throw new ReservationError('NOT_FOUND', 'No encontramos esta clase.')

  if (new Date(session.startsAt) <= new Date()) {
    throw new ReservationError('CLASS_STARTED', 'Esta clase ya comenzó o terminó.')
  }

  const membership = await getMembership(userId)
  if (!membership) {
    throw new ReservationError('NO_MEMBERSHIP', 'Elige un plan para empezar a reservar clases.')
  }
  if (daysUntil(membership.endDate) <= 0) {
    throw new ReservationError('MEMBERSHIP_EXPIRED', 'Renueva tu plan para volver a reservar clases.')
  }

  const store = readStore()
  const entry = getUserEntry(store, userId)

  if (entry.reserved.includes(id)) {
    throw new ReservationError('ALREADY_RESERVED', 'Ya tienes una reserva en esta clase.')
  }
  const conflict = entry.reserved
    .map((reservedId) => buildSession(reservedId))
    .filter((other) => other !== null)
    .find((other) => overlaps(session, other))
  if (conflict) {
    throw new ReservationError('TIME_CONFLICT', `Ya tienes ${conflict.name} reservada en ese horario.`)
  }
  const targetWeek = weekStartOf(session.startsAt)
  const sameWeekCount = entry.reserved
    .map((reservedId) => buildSession(reservedId))
    .filter((other) => other !== null && weekStartOf(other.startsAt) === targetWeek)
    .length
  if (sameWeekCount >= WEEKLY_LIMIT) {
    throw new ReservationError(
      'WEEKLY_LIMIT',
      `Solo puedes reservar ${WEEKLY_LIMIT} clases por semana, de lunes a domingo.`,
    )
  }
  if (session.type === SIMULATE_RACE_TYPE) racedSessionIds.add(id)
  if (session.booked >= session.capacity || racedSessionIds.has(id)) {
    throw new ReservationError('FULL', 'Alguien tomó el último cupo antes que tú. Puedes unirte a la lista de espera.')
  }

  store[userId] = {
    reserved: [...entry.reserved, id],
    waitlist: entry.waitlist.filter((item) => item !== id),
  }
  writeStore(store)
}

export async function joinWaitlist(userId, id) {
  await wait(600)

  const session = buildSession(id)
  if (!session) throw new ReservationError('NOT_FOUND', 'No encontramos esta clase.')

  if (new Date(session.startsAt) <= new Date()) {
    throw new ReservationError('CLASS_STARTED', 'Esta clase ya comenzó o terminó.')
  }

  const store = readStore()
  const entry = getUserEntry(store, userId)

  if (!entry.waitlist.includes(id)) {
    store[userId] = { ...entry, waitlist: [...entry.waitlist, id] }
    writeStore(store)
  }
}

export async function cancelReservation(userId, id) {
  await wait(600)

  const session = buildSession(id)
  if (!session) throw new ReservationError('NOT_FOUND', 'No encontramos esta clase.')

  const store = readStore()
  const entry = getUserEntry(store, userId)

  const wasReserved = entry.reserved.includes(id)
  const wasWaiting = entry.waitlist.includes(id)
  if (!wasReserved && !wasWaiting) {
    throw new ReservationError('NOT_RESERVED', 'No tienes una reserva en esta clase.')
  }

  // Regla de negocio: las reservas se cancelan hasta 2 horas antes
  const hoursLeft = (new Date(session.startsAt) - new Date()) / (1000 * 60 * 60)
  if (wasReserved && hoursLeft < CANCEL_LIMIT_HOURS) {
    throw new ReservationError(
      'TOO_LATE',
      `Solo puedes cancelar hasta ${CANCEL_LIMIT_HOURS} horas antes de la clase.`,
    )
  }

  store[userId] = {
    reserved: entry.reserved.filter((item) => item !== id),
    waitlist: entry.waitlist.filter((item) => item !== id),
  }
  writeStore(store)
}