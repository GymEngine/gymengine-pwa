// SERVICIO TEMPORAL: simula el backend de medidas corporales.
// Las medidas viven en localStorage solo para que sobrevivan a recargar;
// con FastAPI vivirán en la base de datos.

import { addDays, toISODate } from '../lib/dates'
import { validateMeasurement, validateWeightGoal } from '../lib/measurements'

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

const STORAGE_KEY = 'gym-measurements'
const GOAL_STORAGE_KEY = 'gym-weight-goal'
const FAIL = { progress: false }

// Error con código. Si es INVALID_DATA, `fields` dice qué campos fallaron: { weightKg: 'mensaje' }
export class MeasurementError extends Error {
  constructor(code, message, fields = {}) {
    super(message)
    this.name = 'MeasurementError'
    this.code = code
    this.fields = fields
  }
}

// ---------- Datos (el "servidor") ----------

// Del más antiguo al más reciente. Siempre relativo a hoy, nunca fechas fijas.
function seedStore() {
  const today = toISODate()
  const rows = [
    [-70, 82.4, 24.8, 92.0],
    [-63, 82.0, null, null],
    [-56, 81.3, 24.1, 91.0],
    [-49, 81.5, null, null],
    [-42, 80.6, 23.4, 90.0],
    [-35, 80.2, null, null],
    [-28, 79.9, 22.7, 89.0],
    [-14, 79.1, 22.1, 88.5],
    [-7, 78.8, null, null],
  ]

  return {
    1: rows.map(([days, weightKg, bodyFatPercent, waistCm]) => ({
      date: addDays(today, days),
      weightKg,
      heightCm: 175,
      bodyFatPercent,
      waistCm,
    })),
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

function readGoals() {
  try {
    const raw = localStorage.getItem(GOAL_STORAGE_KEY)
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

function writeGoals(goals) {
  try {
    localStorage.setItem(GOAL_STORAGE_KEY, JSON.stringify(goals))
  } catch {
    // Sin almacenamiento disponible
  }
}

// Índice de masa corporal: kg / (metros al cuadrado), con 1 decimal
function calcBmi(weightKg, heightCm) {
  const meters = heightCm / 100
  return Math.round((weightKg / (meters * meters)) * 10) / 10
}

// ---------- Consultas ----------

export async function getProgress(userId) {
  await wait(700)
  if (FAIL.progress) throw new Error('No pudimos cargar tu progreso.')

  const entries = readStore()[userId] ?? []
  const today = toISODate()
  const goalWeightKg = readGoals()[userId] ?? null

  return {
    today,
    loggedToday: entries.some((entry) => entry.date === today),
    lastHeightCm: entries.length > 0 ? entries[entries.length - 1].heightCm : null,
    goalWeightKg,
    // waistCm ?? null: los registros guardados antes de existir este campo no lo tienen (undefined)
    entries: entries.map((entry) => ({
      ...entry,
      waistCm: entry.waistCm ?? null,
      bmi: calcBmi(entry.weightKg, entry.heightCm),
    })),
  }
}

// ---------- Acciones (aquí el "servidor" aplica las reglas) ----------

// Arma el registro de HOY (la fecha la pone el servidor) redondeando cada medida
function buildTodayEntry(values) {
  const waistCm = values.waistCm ?? null

  return {
    date: toISODate(),
    weightKg: Math.round(values.weightKg * 10) / 10,
    heightCm: Math.round(values.heightCm),
    bodyFatPercent: values.bodyFatPercent === null ? null : Math.round(values.bodyFatPercent * 10) / 10,
    waistCm: waistCm === null ? null : Math.round(waistCm * 10) / 10,
  }
}

// values = { weightKg, heightCm, bodyFatPercent, waistCm }: números, o null si el campo (opcional) se dejó vacío
export async function saveMeasurement(userId, values) {
  await wait(800)

  // Lo que llega del navegador no es confiable: el servidor valida SIEMPRE, aunque el formulario ya lo haya hecho
  const errors = validateMeasurement(values ?? {})
  if (Object.keys(errors).length > 0) {
    throw new MeasurementError('INVALID_DATA', 'Revisa los datos marcados en rojo.', errors)
  }

  const store = readStore()
  const entries = store[userId] ?? []
  const today = toISODate()

  if (entries.some((entry) => entry.date === today)) {
    throw new MeasurementError('ALREADY_LOGGED', 'Ya hay un registro de hoy. Actualiza tus medidas en lugar de crear otro.')
  }

  const entry = buildTodayEntry(values)

  store[userId] = [...entries, entry]
  writeStore(store)

  return entry
}

// Corrige el registro de HOY. Si no existe, no lo crea: eso es trabajo de saveMeasurement.
export async function updateMeasurement(userId, values) {
  await wait(800)

  const errors = validateMeasurement(values ?? {})
  if (Object.keys(errors).length > 0) {
    throw new MeasurementError('INVALID_DATA', 'Revisa los datos marcados en rojo.', errors)
  }

  const store = readStore()
  const entries = store[userId] ?? []
  const today = toISODate()

  if (!entries.some((entry) => entry.date === today)) {
    throw new MeasurementError('NOT_FOUND', 'Todavía no hay un registro de hoy para actualizar. Toca Guardar para crearlo.')
  }

  const updated = buildTodayEntry(values)

  store[userId] = entries.map((entry) => (entry.date === today ? updated : entry))
  writeStore(store)

  return updated
}

// goalKg = número entre 20 y 300 (kg), o null para quitar la meta
export async function saveWeightGoal(userId, goalKg) {
  await wait(500)

  const goals = readGoals()

  if (goalKg === null) {
    delete goals[userId]
    writeGoals(goals)
    return null
  }

  // Lo que llega del navegador no es confiable: el servidor valida SIEMPRE
  const error = validateWeightGoal(goalKg)
  if (error) {
    throw new MeasurementError('INVALID_GOAL', error)
  }

  const rounded = Math.round(goalKg * 10) / 10
  goals[userId] = rounded
  writeGoals(goals)

  return rounded
}

// date = 'YYYY-MM-DD' del registro que se quiere borrar. Solo se puede borrar el de HOY.
export async function deleteMeasurement(userId, date) {
  await wait(600)

  const today = toISODate()

  if (date !== today) {
    throw new MeasurementError('NOT_TODAY', 'Solo puedes eliminar el registro de hoy.')
  }

  const store = readStore()
  const entries = store[userId] ?? []

  if (!entries.some((entry) => entry.date === today)) {
    throw new MeasurementError('NOT_FOUND', 'No encontramos tu registro de hoy. Puede que ya lo hayas eliminado.')
  }

  store[userId] = entries.filter((entry) => entry.date !== today)
  writeStore(store)

  return null
}