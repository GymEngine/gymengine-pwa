// SERVICIO TEMPORAL: simula el backend de rutinas y entrenamientos.
// Los entrenamientos guardados viven en localStorage solo para que sobrevivan a recargar;
// con FastAPI vivirán en la base de datos.

import { addDays, parseDate, toISODate } from '../lib/dates'

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

const STORAGE_KEY = 'gym-workouts'
const FAIL = { routine: false }

// SOLO PARA PRUEBAS: pon 'lun', 'mar'... para fingir que hoy es ese día. Déjalo en null para desactivarlo.
const TODAY_OVERRIDE = null

export const WEEK_DAYS = [
  { key: 'lun', label: 'Lun', name: 'Lunes' },
  { key: 'mar', label: 'Mar', name: 'Martes' },
  { key: 'mie', label: 'Mié', name: 'Miércoles' },
  { key: 'jue', label: 'Jue', name: 'Jueves' },
  { key: 'vie', label: 'Vie', name: 'Viernes' },
  { key: 'sab', label: 'Sáb', name: 'Sábado' },
  { key: 'dom', label: 'Dom', name: 'Domingo' },
]

// Date.getDay(): 0 = domingo ... 6 = sábado
const KEY_BY_GETDAY = ['dom', 'lun', 'mar', 'mie', 'jue', 'vie', 'sab']

// Plan semanal del usuario 1. Los días que no aparecen aquí son de descanso.
const PLAN = {
  lun: {
    name: 'Empuje · Pecho y hombros',
    exercises: [
      { id: 1, name: 'Press de banca', sets: 4, reps: 10 },
      { id: 2, name: 'Press militar', sets: 3, reps: 12 },
      { id: 3, name: 'Aperturas con mancuernas', sets: 3, reps: 15 },
      { id: 4, name: 'Fondos en banco', sets: 3, reps: 12 },
    ],
  },
  mar: {
    name: 'Tirón · Espalda y bíceps',
    exercises: [
      { id: 5, name: 'Dominadas asistidas', sets: 4, reps: 8 },
      { id: 6, name: 'Remo con barra', sets: 4, reps: 10 },
      { id: 7, name: 'Curl de bíceps', sets: 3, reps: 12 },
    ],
  },
  mie: {
    name: 'Piernas',
    exercises: [
      { id: 8, name: 'Sentadilla', sets: 4, reps: 10 },
      { id: 9, name: 'Peso muerto rumano', sets: 3, reps: 10 },
      { id: 10, name: 'Prensa de piernas', sets: 3, reps: 12 },
      { id: 11, name: 'Elevación de talones', sets: 4, reps: 15 },
    ],
  },
  jue: {
    name: 'Hombros y brazos',
    exercises: [
      { id: 12, name: 'Elevaciones laterales', sets: 4, reps: 15 },
      { id: 13, name: 'Extensión de tríceps', sets: 3, reps: 12 },
      { id: 14, name: 'Curl martillo', sets: 3, reps: 12 },
    ],
  },
  vie: {
    name: 'Cuerpo completo',
    exercises: [
      { id: 15, name: 'Peso muerto', sets: 4, reps: 6 },
      { id: 16, name: 'Press inclinado', sets: 3, reps: 10 },
      { id: 17, name: 'Zancadas', sets: 3, reps: 12 },
    ],
  },
  sab: {
    name: 'Cardio y core',
    exercises: [
      { id: 18, name: 'Plancha', sets: 3, reps: 1 },
      { id: 19, name: 'Abdominales en banco', sets: 3, reps: 20 },
      { id: 20, name: 'Remo en máquina', sets: 2, reps: 10 },
    ],
  },
}

export class WorkoutError extends Error {
  constructor(code, message) {
    super(message)
    this.name = 'WorkoutError'
    this.code = code
  }
}

// ---------- Datos (el "servidor") ----------

function getTodayKey() {
  return TODAY_OVERRIDE ?? KEY_BY_GETDAY[new Date().getDay()]
}

function getPlan(userId) {
  return userId === 1 ? PLAN : null
}

// Del más antiguo al más reciente (así el último elemento es siempre el último entrenamiento)
function seedStore() {
  const today = toISODate()
  return {
    1: [
      { date: addDays(today, -16), completedSets: 13, totalSets: 13 },
      { date: addDays(today, -9), completedSets: 8, totalSets: 12 },
      { date: addDays(today, -7), completedSets: 10, totalSets: 10 },
      { date: addDays(today, -4), completedSets: 6, totalSets: 13 },
      { date: addDays(today, -2), completedSets: 9, totalSets: 12, weights: { 1: 60, 2: 35 } },
    ],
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

function countSets(workout) {
  return workout.exercises.reduce((total, exercise) => total + exercise.sets, 0)
}

// Lunes de la semana de una fecha ('YYYY-MM-DD'). Las semanas van de lunes a domingo.
function weekStartOf(isoDate) {
  const daysSinceMonday = (parseDate(isoDate).getDay() + 6) % 7
  return addDays(isoDate, -daysSinceMonday)
}

// Para cada ejercicio, el peso de la ÚLTIMA vez que lo registraste: { [idEjercicio]: kg }
function getLastWeights(logs) {
  const lastWeights = {}
  for (const log of [...logs].reverse()) {
    for (const [id, kg] of Object.entries(log.weights ?? {})) {
      if (!(id in lastWeights)) lastWeights[id] = kg
    }
  }
  return lastWeights
}

// ---------- Consultas ----------

export async function getRoutine(userId) {
  await wait(700)
  if (FAIL.routine) throw new Error('No pudimos cargar tu rutina.')

  const plan = getPlan(userId)
  if (!plan) return null

  const logs = readStore()[userId] ?? []
  const today = toISODate()

  // Entrenamientos de ESTA semana (lunes a domingo). Las fechas 'YYYY-MM-DD' se pueden comparar como texto.
  const weekStart = weekStartOf(today)
  const weekEnd = addDays(weekStart, 6)
  const weekLogs = logs.filter((log) => log.date >= weekStart && log.date <= weekEnd)
  const trainedKeys = weekLogs.map((log) => KEY_BY_GETDAY[parseDate(log.date).getDay()])

  return {
    name: 'Plan de hipertrofia',
    todayKey: getTodayKey(),
    loggedToday: logs.some((log) => log.date === today),
    lastWorkout: logs.length > 0 ? logs[logs.length - 1] : null,
    lastWeights: getLastWeights(logs),
    week: { trainedDays: weekLogs.length, plannedDays: Object.keys(plan).length },
    days: WEEK_DAYS.map((day) => ({ ...day, workout: plan[day.key] ?? null, trained: trainedKeys.includes(day.key) })),
  }
}

const HISTORY_LIMIT = 20

// Entrenamientos guardados, del más reciente al más antiguo (máximo 20). Lista vacía si no hay ninguno.
export async function getWorkoutHistory(userId) {
  await wait(600)
  if (FAIL.routine) throw new Error('No pudimos cargar tu historial.')

  const logs = readStore()[userId] ?? []

  return [...logs]
    .reverse()
    .slice(0, HISTORY_LIMIT)
    .map((log) => {
      const weekdayKey = KEY_BY_GETDAY[parseDate(log.date).getDay()]

      return {
        date: log.date,
        dayName: WEEK_DAYS.find((day) => day.key === weekdayKey).name,
        completedSets: log.completedSets,
        totalSets: log.totalSets,
        percent: Math.round((log.completedSets / log.totalSets) * 100),
      }
    })
}

export async function getTodayRoutine(userId) {
  await wait(1200)
  if (FAIL.routine) throw new Error('No pudimos cargar tu rutina de hoy.')

  const plan = getPlan(userId)
  return plan?.[getTodayKey()] ?? null
}

// ---------- Acciones (aquí el "servidor" aplica las reglas) ----------

// completed = { [idDelEjercicio]: seriesHechas }, por ejemplo { 1: 4, 2: 2 }
// weights = { [idDelEjercicio]: kg }, opcional, por ejemplo { 1: 62.5 }
export async function saveWorkout(userId, dayKey, completed, weights = {}) {
  await wait(800)

  const plan = getPlan(userId)
  if (!plan) throw new WorkoutError('NO_ROUTINE', 'Todavía no tienes una rutina asignada.')

  const workout = plan[dayKey]
  if (!workout) throw new WorkoutError('NOT_FOUND', 'No encontramos ese día en tu rutina.')

  if (dayKey !== getTodayKey()) {
    throw new WorkoutError('NOT_TODAY', 'Solo puedes registrar el entrenamiento de hoy.')
  }

  // Lo que llega del navegador no es confiable: se valida cada ejercicio y cada cantidad
  const entries = Object.entries(completed ?? {})
  const isValid = entries.every(([id, done]) => {
    const exercise = workout.exercises.find((item) => String(item.id) === id)
    return exercise && Number.isInteger(done) && done >= 0 && done <= exercise.sets
  })
  if (!isValid) throw new WorkoutError('INVALID_DATA', 'No pudimos leer tu entrenamiento. Inténtalo de nuevo.')

  // Los pesos también vienen del navegador: ejercicio que exista en ese día y un número razonable
  const weightEntries = Object.entries(weights ?? {})
  const areWeightsValid = weightEntries.every(([id, kg]) => {
    return workout.exercises.some((item) => String(item.id) === id) && Number.isFinite(kg) && kg >= 0.5 && kg <= 500
  })
  if (!areWeightsValid) {
    throw new WorkoutError('INVALID_WEIGHT', 'El peso debe ser un número entre 0.5 y 500 kg.')
  }

  const store = readStore()
  const logs = store[userId] ?? []
  const today = toISODate()

  if (logs.some((log) => log.date === today)) {
    throw new WorkoutError('ALREADY_LOGGED', 'Ya registraste tu entrenamiento de hoy.')
  }

  const completedSets = entries.reduce((total, [, done]) => total + done, 0)
  if (completedSets === 0) {
    throw new WorkoutError('EMPTY_WORKOUT', 'Marca al menos una serie para guardar tu entrenamiento.')
  }

  // Solo se guarda el peso de los ejercicios en los que hiciste al menos una serie
  const savedWeights = {}
  for (const [id, kg] of weightEntries) {
    if (completed[id] > 0) savedWeights[id] = Math.round(kg * 10) / 10
  }

  const log = { date: today, dayKey, completedSets, totalSets: countSets(workout), weights: savedWeights }
  store[userId] = [...logs, log]
  writeStore(store)

  return log
}