// SERVICIO TEMPORAL: simula el backend de medidas corporales.
// Las medidas viven en localStorage solo para que sobrevivan a recargar;
// con FastAPI vivirán en la base de datos.

import { addDays, toISODate } from '../lib/dates'
import { validateMeasurement } from '../lib/measurements'

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

const STORAGE_KEY = 'gym-measurements'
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
    [-70, 82.4, 24.8],
    [-63, 82.0, null],
    [-56, 81.3, 24.1],
    [-49, 81.5, null],
    [-42, 80.6, 23.4],
    [-35, 80.2, null],
    [-28, 79.9, 22.7],
    [-14, 79.1, 22.1],
    [-7, 78.8, null],
  ]

  return {
    1: rows.map(([days, weightKg, bodyFatPercent]) => ({
      date: addDays(today, days),
      weightKg,
      heightCm: 175,
      bodyFatPercent,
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

  return {
    today,
    loggedToday: entries.some((entry) => entry.date === today),
    lastHeightCm: entries.length > 0 ? entries[entries.length - 1].heightCm : null,
    entries: entries.map((entry) => ({ ...entry, bmi: calcBmi(entry.weightKg, entry.heightCm) })),
  }
}

// ---------- Acciones (aquí el "servidor" aplica las reglas) ----------

// values = { weightKg, heightCm, bodyFatPercent }: números, o null si el campo (opcional) se dejó vacío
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
    throw new MeasurementError('ALREADY_LOGGED', 'Ya registraste tus medidas de hoy. Mañana podrás registrar otras.')
  }

  const entry = {
    date: today,
    weightKg: Math.round(values.weightKg * 10) / 10,
    heightCm: Math.round(values.heightCm),
    bodyFatPercent: values.bodyFatPercent === null ? null : Math.round(values.bodyFatPercent * 10) / 10,
  }

  store[userId] = [...entries, entry]
  writeStore(store)

  return entry
}