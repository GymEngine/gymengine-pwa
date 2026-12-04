// SERVICIO TEMPORAL: simula el backend del perfil.
// Con FastAPI vivirá en la base de datos; aquí usa localStorage solo para sobrevivir a recargar.

import { cleanName, normalizePhone, validateProfile } from '../lib/profile'

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

const STORAGE_KEY = 'gym-profile'
const FAIL = { profile: false }

// Error con código. Si es INVALID_DATA, `fields` dice qué campos fallaron: { firstName: 'mensaje' }
export class ProfileError extends Error {
  constructor(code, message, fields = {}) {
    super(message)
    this.name = 'ProfileError'
    this.code = code
    this.fields = fields
  }
}

function seedStore() {
  return { 1: { firstName: 'Darki', lastName: 'Demo', phone: '987654321' } }
}

function readStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : seedStore()
  } catch {
    return seedStore()
  }
}

// Devuelve { firstName, lastName, phone }, o null si el usuario todavía no completó su perfil
export async function getProfile(userId) {
  await wait(600)
  if (FAIL.profile) throw new Error('No pudimos cargar tu perfil.')

  return readStore()[userId] ?? null
}

// values = { firstName, lastName, phone }: TEXTOS tal como los escribió la persona
export async function updateProfile(userId, values) {
  await wait(800)

  // Lo que llega del navegador no es confiable: el servidor valida SIEMPRE
  const errors = validateProfile(values ?? {})
  if (Object.keys(errors).length > 0) {
    throw new ProfileError('INVALID_DATA', 'Revisa los datos marcados en rojo.', errors)
  }

  const profile = {
    firstName: cleanName(values.firstName),
    lastName: cleanName(values.lastName),
    phone: normalizePhone(values.phone),
  }

  const store = readStore()
  store[userId] = profile
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store))

  return profile
}