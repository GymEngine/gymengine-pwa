import { addDays, todayISO } from '../../lib/dates'
import { centsToText, toCents } from '../../lib/money'

// "Base de datos" de mentira del gimnasio. Se guarda en localStorage del navegador.
// Es compartida por todos los roles: lo que registra Recepción lo verán luego Coach y Dueño.
const STORAGE_KEY = 'gym-mock-db'
const DB_VERSION = 4 // 2: pases y congelamientos · 3: fecha de pago y cierres de caja · 4: datos del Coach

let memoryDb = null // respaldo por si localStorage no está disponible

function uuid() {
  return crypto.randomUUID()
}

function membership(userId, plan, startOffsetDays, method = 'YAPE') {
  const start = addDays(todayISO(), startOffsetDays)
  return {
    id: uuid(),
    usuario_id: userId,
    plan_membresia_id: plan.id,
    fecha_inicio: start,
    fecha_fin: addDays(start, plan.duracion_dias),
    monto_pagado: plan.precio,
    moneda: 'PEN',
    metodo_pago: method,
    estado: 'ACTIVA',
    motivo_anulacion: null,
    // El pago se hizo el día que empezó la membresía (a mediodía, hora local). La caja usa esta fecha.
    created_at: new Date(`${start}T12:00:00`).toISOString(),
  }
}

// Identificador del coach de ejemplo: en la API real, el coach sale del token de quien inició sesión
export const COACH_ID = 'demo-coach'

// Código del pase: PD-20261222-001
export function passCode(dateISO, number) {
  return `PD-${dateISO.replaceAll('-', '')}-${String(number).padStart(3, '0')}`
}

function seed() {
  const plans = [
    { id: 1, nombre: 'Mensual', duracion_dias: 30, precio: '89.00', activo: true },
    { id: 2, nombre: 'Trimestral', duracion_dias: 90, precio: '229.00', activo: true },
    { id: 3, nombre: 'Anual', duracion_dias: 365, precio: '799.00', activo: true },
    { id: 4, nombre: 'Promo verano 2024', duracion_dias: 30, precio: '60.00', activo: false },
  ]

  const people = [
    ['Camila', 'Rojas Vega', '70123456', 'camila.rojas@example.com', '987654321', 1, -10], // vigente
    ['Luis', 'Paredes Soto', '70234567', 'luis.paredes@example.com', '986543210', 1, -26], // vence en 4 días
    ['Valeria', 'Huamán Torres', '70345678', null, '985432109', 2, -100], // vencida
    ['Diego', 'Quispe Mamani', '70456789', 'diego.q@example.com', null, 3, -40], // anual vigente
    ['Andrea', 'Castillo Rivas', '70567890', 'andrea.c@example.com', '984321098', null, 0], // sin membresía
    ['Jorge', 'Salazar León', '70678901', null, '983210987', 1, -29], // vence mañana
    ['María Fernanda', 'Ortiz Díaz', '70789012', 'mf.ortiz@example.com', '982109876', 2, -20], // trimestral vigente
    ['Sofía', 'Mendoza Ruiz', '70890123', 'sofia.m@example.com', '981098765', 1, -45], // vencida
  ]

  const socios = people.map(([nombres, apellidos, numero_documento, email, telefono, planId, offset]) => {
    const id = uuid()
    const plan = plans.find((candidate) => candidate.id === planId)
    return {
      id,
      tipo_documento: 'DNI',
      numero_documento,
      nombres,
      apellidos,
      email: email ?? `${numero_documento}@sin-correo.local`,
      telefono,
      estado: 'ACTIVO',
      membresias: plan ? [membership(id, plan, offset)] : [],
      // Datos del Coach: por defecto el socio no tiene entrenador, objetivo ni medidas
      entrenador_id: null,
      objetivo: null,
      medidas: [],
    }
  })

  // ---- Área del Coach: quiénes son sus socios, qué medidas tienen, cuándo vinieron y sus notas ----
  // [documento, objetivo, medidas [[días atrás, peso kg, cintura cm]], visitas [[días atrás, hora]]]
  const coachData = [
    ['70123456', 'Tonificar', [[-60, 68.5, 78], [-30, 67.2, 76.5], [-3, 66.4, 75]], [[0, '07:10'], [1, '07:05'], [3, '07:15'], [5, '07:00']]],
    ['70234567', 'Bajar de peso', [[-45, 82, 94], [-10, 80.5, 92]], [[1, '18:20'], [2, '18:10'], [5, '18:30']]],
    ['70345678', 'Volver a entrenar', [], [[9, '17:45']]],
    ['70456789', 'Ganar masa muscular', [[-40, 90.1, 99], [-5, 88.7, 97.5]], [[0, '08:30'], [1, '08:40'], [3, '08:20']]],
    ['70789012', 'Mejorar resistencia', [[-20, 60.2, 71]], [[2, '19:00']]],
  ]
  const attendance = []
  let attendanceId = 0
  const addVisit = (userId, daysAgo, time) => {
    attendanceId += 1
    attendance.push({ id: attendanceId, usuario_id: userId, fecha: addDays(todayISO(), -daysAgo), hora: time })
  }
  for (const [document, goal, measures, visits] of coachData) {
    const socio = socios.find((candidate) => candidate.numero_documento === document)
    socio.entrenador_id = COACH_ID
    socio.objetivo = goal
    socio.medidas = measures.map(([daysAgo, weight, waist]) => ({
      fecha: addDays(todayISO(), daysAgo),
      peso_kg: weight,
      cintura_cm: waist,
    }))
    for (const [daysAgo, time] of visits) addVisit(socio.id, daysAgo, time)
  }
  // Jorge (no es socio de este coach) también vino hoy: la asistencia del día incluye a todos
  addVisit(socios.find((candidate) => candidate.numero_documento === '70678901').id, 0, '09:05')

  const luis = socios.find((candidate) => candidate.numero_documento === '70234567')
  const notas_coach = [
    {
      id: uuid(),
      usuario_id: luis.id,
      texto: 'Molestia leve en la rodilla izquierda: evitar sentadilla profunda por ahora.',
      created_at: new Date(`${addDays(todayISO(), -7)}T18:40:00`).toISOString(),
    },
  ]

  const today = todayISO()
  const pases = [
    { id: 1, codigo: passCode(today, 1), nombre_visitante: 'Marcos Vidal', monto_pagado: '15.00', moneda: 'PEN', metodo_pago: 'EFECTIVO', estado: 'ACTIVO', fecha: today, created_at: new Date().toISOString() },
    { id: 2, codigo: passCode(today, 2), nombre_visitante: 'Lucía Prado', monto_pagado: '15.00', moneda: 'PEN', metodo_pago: 'YAPE', estado: 'ACTIVO', fecha: today, created_at: new Date().toISOString() },
  ]

  // Cierres de caja de días anteriores (para que el historial no empiece vacío)
  const closing = (daysAgo, expected, counted, digital, note) => {
    const date = addDays(today, -daysAgo)
    return {
      id: uuid(),
      fecha: date,
      efectivo_esperado: expected,
      efectivo_contado: counted,
      diferencia: centsToText(toCents(counted) - toCents(expected)),
      total_digital: digital,
      observacion: note,
      created_at: new Date(`${date}T20:30:00`).toISOString(),
    }
  }
  const cierres = [
    closing(1, '254.00', '254.00', '318.00', null),
    closing(2, '120.00', '115.00', '89.00', 'Faltaron 5 soles de vuelto'),
  ]

  return { version: DB_VERSION, plans, socios, pases, congelamientos: [], cierres, asistencias: attendance, notas_coach }
}

export function loadDb() {
  if (memoryDb) return memoryDb

  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const saved = raw ? JSON.parse(raw) : null
    if (saved?.version === DB_VERSION) {
      memoryDb = saved
      return memoryDb
    }
  } catch {
    // datos corruptos o sin almacenamiento: se vuelve a sembrar
  }

  memoryDb = seed()
  saveDb()
  return memoryDb
}

export function saveDb() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(memoryDb))
  } catch {
    // sin almacenamiento: los datos viven solo mientras la pestaña esté abierta
  }
}

export function resetDb() {
  memoryDb = seed()
  saveDb()
}

export { uuid }
