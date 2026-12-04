// SERVICIO TEMPORAL: simula el backend de asistencias.
// La asistencia la registra el gimnasio al entrar (QR o recepción): el socio SOLO la consulta, no hay función para escribir.
// Aquí las visitas se generan relativas a HOY; con FastAPI saldrán de la base de datos.

import { addDays, toISODate } from '../lib/dates'
import { isValidMonthKey, monthOf, startOfWeek } from '../lib/calendar'

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

const FAIL = { attendance: false }

// Regla de negocio (la decide el servidor): una semana "cuenta" para la racha si tiene al menos 3 visitas
const MIN_VISITS_PER_WEEK = 3

export class AttendanceError extends Error {
  constructor(code, message) {
    super(message)
    this.name = 'AttendanceError'
    this.code = code
  }
}

// Visitas de ejemplo del usuario 1: lunes, miércoles y viernes de las últimas 12 semanas,
// salvo la semana 7 (solo 1 visita) para que la racha tenga un corte visible. Nunca visitas en el futuro.
function seedVisits(today) {
  const monday = startOfWeek(today)
  const slots = [
    { offset: 0, time: '07:00' },
    { offset: 2, time: '18:30' },
    { offset: 4, time: '19:00' },
  ]
  const visits = []

  for (let week = 0; week < 12; week++) {
    const weekStart = addDays(monday, -7 * week)
    const weekSlots = week === 7 ? slots.slice(0, 1) : slots

    for (const slot of weekSlots) {
      const date = addDays(weekStart, slot.offset)
      if (date <= today) visits.push({ id: `visit-${date}`, date, time: slot.time })
    }
  }

  return visits.sort((a, b) => a.date.localeCompare(b.date))
}

function getVisits(userId, today) {
  return userId === 1 ? seedVisits(today) : []
}

// Semanas seguidas (de lunes a domingo) con al menos MIN_VISITS_PER_WEEK visitas.
// La semana en curso suma si ya cumplió la meta, pero NO rompe la racha si todavía no (aún está en marcha).
function calcStreakWeeks(visits, today) {
  const countByWeek = {}
  for (const visit of visits) {
    const week = startOfWeek(visit.date)
    countByWeek[week] = (countByWeek[week] ?? 0) + 1
  }

  let streak = 0
  let week = startOfWeek(today)

  if ((countByWeek[week] ?? 0) >= MIN_VISITS_PER_WEEK) streak += 1
  week = addDays(week, -7)

  while ((countByWeek[week] ?? 0) >= MIN_VISITS_PER_WEEK) {
    streak += 1
    week = addDays(week, -7)
  }

  return streak
}

// requestedMonth: 'YYYY-MM' o null (= el mes actual). Devuelve el mes que REALMENTE se muestra.
export async function getAttendance(userId, requestedMonth = null) {
  await wait(600)
  if (FAIL.attendance) throw new Error('No pudimos cargar tus asistencias.')

  if (requestedMonth !== null && !isValidMonthKey(requestedMonth)) {
    throw new AttendanceError('INVALID_MONTH', 'Ese mes no es válido.')
  }

  const today = toISODate()
  const currentMonth = monthOf(today)
  const allVisits = getVisits(userId, today)
  const firstMonth = allVisits.length > 0 ? monthOf(allVisits[0].date) : currentMonth

  // Nunca se muestran meses futuros ('YYYY-MM' se puede comparar como texto: orden alfabético = orden cronológico)
  const month = requestedMonth === null || requestedMonth > currentMonth ? currentMonth : requestedMonth

  return {
    today,
    month,
    currentMonth,
    firstMonth,
    visits: allVisits.filter((visit) => monthOf(visit.date) === month),
    stats: {
      visitsInMonth: allVisits.filter((visit) => monthOf(visit.date) === month).length,
      totalVisits: allVisits.length,
      streakWeeks: calcStreakWeeks(allVisits, today),
    },
    // Progreso de la SEMANA EN CURSO (lunes a hoy), calculado por el servidor junto con la meta semanal
    week: {
      visits: allVisits.filter((visit) => visit.date >= startOfWeek(today)).length,
      goal: MIN_VISITS_PER_WEEK,
    },
  }
}
