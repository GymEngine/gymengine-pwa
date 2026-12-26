import { ApiError } from '../api'
import { addDays, daysBetween, toISODate, todayISO } from '../../lib/dates'
import { centsToText, toCents } from '../../lib/money'
import { loadDb } from './db'
import { currentMembership, NOT_HANDLED, normalize, toSearchItem } from './helpers'

// Rutas simuladas del Dueño sobre sus socios. Las tres son PROPUESTAS: el contrato solo tiene la búsqueda de Recepción.
//  - GET /owner/socios?estado=&q=   lista con filtro de estado y búsqueda
//  - GET /owner/socios/resumen      cifras de renovaciones
//  - GET /owner/socios/{id}         ficha de solo lectura (membresías, pagos y asistencia)
// Lo que el contrato no dice está marcado como SUPOSICIÓN.

const EXPIRING_DAYS = 7 // SUPOSICIÓN: "por vencer" = vence dentro de los próximos 7 días (hoy incluido)
const LOOKBACK_DAYS = 30 // SUPOSICIÓN: "no renovó" = su membresía venció en los últimos 30 días y no tiene otra
const LIST_LIMIT = 100 // SUPOSICIÓN: sin paginación todavía; la API real debería paginar
const VISITS_SHOWN = 10

const STATES = ['VIGENTE', 'POR_VENCER', 'VENCIDA', 'SIN_MEMBRESIA']

// Estado de un socio según su membresía más reciente (las congeladas cuentan como vigentes: aún no vencieron)
function stateOf(socio, today) {
  const current = currentMembership(socio)
  if (!current) return 'SIN_MEMBRESIA'
  if (current.fecha_fin < today) return 'VENCIDA'
  return daysBetween(today, current.fecha_fin) <= EXPIRING_DAYS ? 'POR_VENCER' : 'VIGENTE'
}

// "VIGENTE" también incluye a los que están por vencer: así la cifra coincide con "socios vigentes" del panel
function matchesState(state, wanted) {
  if (!wanted) return true
  if (wanted === 'VIGENTE') return state === 'VIGENTE' || state === 'POR_VENCER'
  return state === wanted
}

// El coach asignado (lección 19) también viaja con el socio: la pantalla de Personal y la ficha lo muestran
function memberItem(db, socio) {
  const coach = socio.entrenador_id != null ? db.personal.find((person) => String(person.id) === String(socio.entrenador_id)) : null
  return {
    ...toSearchItem(db, socio),
    fecha_registro: socio.fecha_registro,
    entrenador_id: coach?.id ?? null,
    entrenador_nombre: coach ? `${coach.nombres} ${coach.apellidos}` : null,
  }
}

// ---------- GET /owner/socios?estado=&q= ----------
function listMembers(url) {
  const db = loadDb()
  const today = todayISO()
  const wanted = url.searchParams.get('estado') ?? ''
  const needle = normalize(url.searchParams.get('q') ?? '').trim()

  if (wanted && !STATES.includes(wanted)) {
    throw new ApiError('INVALID_DATA', undefined, { status: 422, fields: { estado: 'Estado no válido' } })
  }

  return db.socios
    .filter((socio) => matchesState(stateOf(socio, today), wanted))
    .filter(
      (socio) =>
        !needle || normalize(`${socio.nombres} ${socio.apellidos} ${socio.numero_documento} ${socio.email}`).includes(needle),
    )
    .sort((a, b) => a.apellidos.localeCompare(b.apellidos, 'es'))
    .slice(0, LIST_LIMIT)
    .map((socio) => memberItem(db, socio))
}

// ---------- GET /owner/socios/resumen ----------
function summary() {
  const db = loadDb()
  const today = todayISO()
  const monthStart = `${today.slice(0, 8)}01`
  const states = db.socios.map((socio) => stateOf(socio, today))
  const count = (state) => states.filter((value) => value === state).length

  const endsWithin = (days) =>
    db.socios.filter((socio) => {
      const current = currentMembership(socio)
      return current !== null && current.fecha_fin >= today && current.fecha_fin <= addDays(today, days)
    }).length

  // Renovación = membresía cobrada este mes de un socio que ya había tenido otra antes
  let renewals = 0
  for (const socio of db.socios) {
    const valid = socio.membresias.filter((item) => item.estado !== 'ANULADA')
    for (const item of valid) {
      const paidOn = toISODate(new Date(item.created_at))
      const hadBefore = valid.some((other) => other.id !== item.id && other.fecha_inicio < item.fecha_inicio)
      if (paidOn >= monthStart && paidOn <= today && hadBefore) renewals += 1
    }
  }

  const notRenewed = db.socios.filter((socio) => {
    const current = currentMembership(socio)
    return current !== null && current.fecha_fin < today && current.fecha_fin >= addDays(today, -LOOKBACK_DAYS)
  }).length

  return {
    por_estado: {
      todos: db.socios.length,
      vigentes: count('VIGENTE') + count('POR_VENCER'),
      por_vencer: count('POR_VENCER'),
      vencidos: count('VENCIDA'),
      sin_membresia: count('SIN_MEMBRESIA'),
    },
    vencen_7_dias: endsWithin(EXPIRING_DAYS),
    vencen_30_dias: endsWithin(30),
    altas_mes: db.socios.filter((socio) => socio.fecha_registro >= monthStart && socio.fecha_registro <= today).length,
    renovaciones_mes: renewals,
    no_renovaron_30_dias: notRenewed,
  }
}

// ---------- GET /owner/socios/{id} ----------
function memberDetail(memberId) {
  const db = loadDb()
  const socio = db.socios.find((candidate) => String(candidate.id) === String(memberId))
  if (!socio) throw new ApiError('NOT_FOUND', undefined, { status: 404 })

  const visits = db.asistencias.filter((visit) => visit.usuario_id === socio.id).sort((a, b) => `${b.fecha} ${b.hora}`.localeCompare(`${a.fecha} ${a.hora}`))
  const memberships = socio.membresias
    .slice()
    .sort((a, b) => b.fecha_inicio.localeCompare(a.fecha_inicio))
    .map((item) => ({
      id: item.id,
      plan_nombre: db.plans.find((plan) => plan.id === item.plan_membresia_id)?.nombre ?? 'Plan eliminado',
      fecha_inicio: item.fecha_inicio,
      fecha_fin: item.fecha_fin,
      monto_pagado: item.monto_pagado,
      moneda: item.moneda,
      metodo_pago: item.metodo_pago,
      estado: item.estado,
      motivo_anulacion: item.motivo_anulacion,
      fecha_pago: toISODate(new Date(item.created_at)),
    }))

  const paid = socio.membresias.filter((item) => item.estado !== 'ANULADA').reduce((total, item) => total + toCents(item.monto_pagado), 0)

  return {
    socio: memberItem(db, socio),
    membresias: memberships,
    total_pagado: centsToText(paid),
    asistencias: visits.slice(0, VISITS_SHOWN).map((visit) => ({ fecha: visit.fecha, hora: visit.hora })),
    asistencias_30_dias: visits.filter((visit) => visit.fecha >= addDays(todayISO(), -30)).length,
  }
}

// ---------- Tabla de rutas ----------
export function handleOwnerMembersRoute(route, url) {
  if (route === 'GET /owner/socios') return listMembers(url)
  if (route === 'GET /owner/socios/resumen') return summary()
  const detailId = route.match(/^GET \/owner\/socios\/([^/]+)$/)?.[1]
  if (detailId) return memberDetail(decodeURIComponent(detailId))
  return NOT_HANDLED
}
