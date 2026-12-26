import { addDays, todayISO } from '../../lib/dates'
import { centsToText, toCents } from '../../lib/money'

// "Base de datos" de mentira del gimnasio. Se guarda en localStorage del navegador.
// Es compartida por todos los roles: lo que registra Recepción lo verán luego Coach y Dueño.
const STORAGE_KEY = 'gym-mock-db'
const DB_VERSION = 8 // 2: pases y congelamientos · 3: fecha de pago y cierres · 4: datos del Coach · 5: ejercicios y rutinas · 6: historial de pagos · 7: fecha de registro del socio · 8: personal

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
export const GYM_ID = 'demo-gym'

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

  // ---- Historial de pagos (lección 17): membresías ANTERIORES de algunos socios, para que el Dueño tenga ingresos de varias semanas ----
  // [documento, [[plan, días atrás en que empezó, método de pago]]]. Cada una termina antes que la membresía actual del socio.
  const paymentHistory = [
    ['70123456', [[1, -40, 'EFECTIVO'], [1, -70, 'YAPE']]],
    ['70234567', [[1, -56, 'EFECTIVO'], [1, -86, 'YAPE']]],
    ['70678901', [[1, -59, 'PLIN']]],
    ['70789012', [[1, -50, 'TARJETA']]],
    ['70456789', [[1, -70, 'TARJETA'], [1, -100, 'EFECTIVO']]],
  ]
  for (const [document, payments] of paymentHistory) {
    const socio = socios.find((candidate) => candidate.numero_documento === document)
    const older = payments.map(([planId, offset, method]) => membership(socio.id, plans.find((plan) => plan.id === planId), offset, method))
    socio.membresias = [...older, ...socio.membresias]
  }

  // ---- Fecha de registro (lección 18): el día en que empezó su primera membresía; quien aún no tiene ninguna se registró hace 3 días ----
  for (const socio of socios) {
    const firstStart = socio.membresias.map((item) => item.fecha_inicio).sort()[0]
    socio.fecha_registro = firstStart ?? addDays(todayISO(), -3)
  }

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

  const grupos_musculares = ['Pecho', 'Espalda', 'Piernas', 'Hombros', 'Brazos', 'Core'].map((nombre, index) => ({ id: index + 1, nombre }))
  const equipamiento = ['Barra', 'Mancuernas', 'Máquina', 'Peso corporal', 'Polea'].map((nombre, index) => ({ id: index + 1, nombre }))
  const groupId = (name) => grupos_musculares.find((group) => group.nombre === name).id
  const equipmentId = (name) => equipamiento.find((item) => item.nombre === name).id

  // [nombre, grupo, equipo, nota técnica, alcance] — GLOBAL = catálogo general; GIMNASIO = creado por este gimnasio
  const exerciseRows = [
    ['Press de banca', 'Pecho', 'Barra', 'Escápulas juntas y pies firmes en el piso.', 'GLOBAL'],
    ['Press inclinado con mancuernas', 'Pecho', 'Mancuernas', null, 'GLOBAL'],
    ['Aperturas en polea', 'Pecho', 'Polea', null, 'GLOBAL'],
    ['Remo con barra', 'Espalda', 'Barra', 'Espalda recta; sube la barra hacia el abdomen.', 'GLOBAL'],
    ['Jalón al pecho', 'Espalda', 'Polea', null, 'GLOBAL'],
    ['Dominadas', 'Espalda', 'Peso corporal', null, 'GLOBAL'],
    ['Sentadilla', 'Piernas', 'Barra', 'Rodillas alineadas con la punta de los pies.', 'GLOBAL'],
    ['Prensa de piernas', 'Piernas', 'Máquina', null, 'GLOBAL'],
    ['Peso muerto rumano', 'Piernas', 'Barra', null, 'GLOBAL'],
    ['Zancadas', 'Piernas', 'Mancuernas', null, 'GLOBAL'],
    ['Press militar', 'Hombros', 'Barra', null, 'GLOBAL'],
    ['Elevaciones laterales', 'Hombros', 'Mancuernas', null, 'GLOBAL'],
    ['Curl de bíceps', 'Brazos', 'Mancuernas', null, 'GLOBAL'],
    ['Extensión de tríceps en polea', 'Brazos', 'Polea', null, 'GLOBAL'],
    ['Plancha', 'Core', 'Peso corporal', null, 'GLOBAL'],
    ['Remo en máquina azul', 'Espalda', 'Máquina', 'La máquina azul del fondo, la de agarre neutro.', 'GIMNASIO'],
    ['Hip thrust', 'Piernas', 'Barra', null, 'GIMNASIO'],
  ]
  const ejercicios = exerciseRows.map(([nombre, group, equipment, nota, alcance], index) => ({
    id: index + 1,
    alcance,
    gimnasio_id: alcance === 'GIMNASIO' ? GYM_ID : null,
    creado_por_id: alcance === 'GIMNASIO' ? COACH_ID : null,
    nombre,
    grupo_muscular_id: groupId(group),
    equipamiento_id: equipmentId(equipment),
    video_url: null,
    video_plataforma: null,
    nota_tecnica: nota,
    activo: true,
  }))
  const exerciseIdOf = (name) => ejercicios.find((item) => item.nombre === name).id

  // día: [nombre, día de la semana (1 = lunes) o null, ejercicios [[nombre, series, reps, descanso, nota]]]
  const makeRoutine = (nombre, memberId, isTemplate, startOffset, days, createdOffset) => {
    const start = memberId ? addDays(todayISO(), startOffset) : null
    return {
      id: uuid(),
      gimnasio_id: GYM_ID,
      usuario_id: memberId,
      creado_por_id: COACH_ID,
      es_plantilla: isTemplate,
      nombre,
      fecha_inicio: start,
      fecha_fin: start ? addDays(start, 60) : null,
      activa: true,
      created_at: new Date(`${addDays(todayISO(), createdOffset)}T10:00:00`).toISOString(),
      dias: days.map(([dayName, weekday, rows], dayIndex) => ({
        id: uuid(),
        nombre: dayName,
        orden: dayIndex + 1,
        dia_semana: weekday,
        ejercicios: rows.map(([exercise, series, reps, rest, note], rowIndex) => ({
          id: uuid(),
          ejercicio_id: exerciseIdOf(exercise),
          orden: rowIndex + 1,
          series_esperadas: series,
          reps_esperadas: reps,
          descanso_seg: rest,
          nota_personal: note ?? null,
        })),
      })),
    }
  }

  const camila = socios.find((candidate) => candidate.numero_documento === '70123456')
  const rutinas = [
    makeRoutine('Full body principiante', null, true, 0, [
      ['Día A', 1, [['Sentadilla', 3, '8-10', 90], ['Press de banca', 3, '8-10', 90], ['Remo con barra', 3, '8-10', 90], ['Plancha', 3, '30-45 s', 60]]],
      ['Día B', 3, [['Prensa de piernas', 3, '10-12', 90], ['Press militar', 3, '8-10', 90], ['Jalón al pecho', 3, '10-12', 90], ['Curl de bíceps', 2, '12', 60]]],
      ['Día C', 5, [['Peso muerto rumano', 3, '8-10', 120], ['Press inclinado con mancuernas', 3, '10', 90], ['Remo en máquina azul', 3, '10-12', 90], ['Extensión de tríceps en polea', 2, '12', 60]]],
    ], -30),
    makeRoutine('Torso / Pierna', null, true, 0, [
      ['Torso', 1, [['Press de banca', 4, '6-8', 120], ['Remo con barra', 4, '6-8', 120], ['Press militar', 3, '8-10', 90], ['Elevaciones laterales', 3, '12-15', 60]]],
      ['Pierna', 3, [['Sentadilla', 4, '6-8', 120], ['Peso muerto rumano', 3, '8-10', 120], ['Zancadas', 3, '10', 90], ['Plancha', 3, '45 s', 60]]],
    ], -20),
    makeRoutine('Tonificación de Camila', camila.id, false, -10, [
      ['Piernas y glúteos', 2, [['Hip thrust', 4, '10-12', 90, 'Pausa de 1 segundo arriba.'], ['Zancadas', 3, '10', 90], ['Prensa de piernas', 3, '12', 90]]],
      ['Torso', 4, [['Jalón al pecho', 3, '12', 75], ['Press inclinado con mancuernas', 3, '10-12', 90], ['Elevaciones laterales', 3, '15', 60]]],
    ], -10),
  ]

  const today = todayISO()
  const pases = [
    { id: 1, codigo: passCode(today, 1), nombre_visitante: 'Marcos Vidal', monto_pagado: '15.00', moneda: 'PEN', metodo_pago: 'EFECTIVO', estado: 'ACTIVO', fecha: today, created_at: new Date().toISOString() },
    { id: 2, codigo: passCode(today, 2), nombre_visitante: 'Lucía Prado', monto_pagado: '15.00', moneda: 'PEN', metodo_pago: 'YAPE', estado: 'ACTIVO', fecha: today, created_at: new Date().toISOString() },
  ]

  // Pases de días anteriores (todos de S/ 15): [días atrás, método]
  const pastPasses = [[1, 'EFECTIVO'], [1, 'YAPE'], [2, 'EFECTIVO'], [3, 'PLIN'], [4, 'EFECTIVO'], [6, 'YAPE'], [8, 'EFECTIVO'], [9, 'TARJETA'], [11, 'YAPE'], [13, 'EFECTIVO'], [15, 'EFECTIVO'], [18, 'YAPE'], [20, 'PLIN'], [22, 'EFECTIVO'], [25, 'YAPE'], [27, 'EFECTIVO'], [30, 'TARJETA'], [33, 'EFECTIVO'], [36, 'YAPE'], [40, 'EFECTIVO'], [44, 'PLIN'], [48, 'EFECTIVO'], [52, 'YAPE'], [57, 'EFECTIVO'], [63, 'TARJETA']]
  for (const [daysAgo, method] of pastPasses) {
    const date = addDays(today, -daysAgo)
    const sameDay = pases.filter((pass) => pass.fecha === date).length
    pases.push({
      id: pases.length + 1,
      codigo: passCode(date, sameDay + 1),
      nombre_visitante: 'Visitante',
      monto_pagado: '15.00',
      moneda: 'PEN',
      metodo_pago: method,
      estado: 'ACTIVO',
      fecha: date,
      created_at: new Date(`${date}T11:00:00`).toISOString(),
    })
  }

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

  // ---- Personal del gimnasio (lección 19): coaches y recepcionistas ----
  // activo: tiene acceso · activada: la persona ya creó su contraseña (si no, está "pendiente"). Carlos usa el COACH_ID: sus socios son los del Coach de ejemplo.
  const plain = (text) => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase() // sin tildes: "Lucía" -> "lucia"
  const staffPerson = (id, nombres, apellidos, numero_documento, rol, activo, activada, offset) => ({
    id,
    tipo_documento: 'DNI',
    numero_documento,
    nombres,
    apellidos,
    email: `${plain(nombres)}.${plain(apellidos.split(' ')[0])}@example.com`,
    telefono: null,
    rol,
    activo,
    activada,
    created_at: new Date(`${addDays(todayISO(), offset)}T09:00:00`).toISOString(),
  })
  const personal = [
    staffPerson(COACH_ID, 'Carlos', 'Medina Cruz', '40123456', 'TRAINER', true, true, -200),
    staffPerson(uuid(), 'Lucía', 'Vargas Ríos', '40234567', 'TRAINER', true, true, -120),
    staffPerson(uuid(), 'Rosa', 'Quispe León', '40345678', 'RECEPTIONIST', true, true, -200),
    staffPerson(uuid(), 'Mario', 'Poma Díaz', '40456789', 'RECEPTIONIST', true, false, -2),
    staffPerson(uuid(), 'Pedro', 'Ríos Soto', '40567890', 'TRAINER', false, true, -300),
  ]

  return { version: DB_VERSION, plans, socios, personal, pases, congelamientos: [], cierres, asistencias: attendance, notas_coach, grupos_musculares, equipamiento, ejercicios, rutinas }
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
