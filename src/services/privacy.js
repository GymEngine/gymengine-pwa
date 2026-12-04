// SERVICIO TEMPORAL: simula el backend de privacidad (consentimientos, descarga de datos y eliminación de cuenta).
// Guarda en localStorage (clave gym-privacy) solo para sobrevivir a recargas; con FastAPI vivirá en la base de datos.

import { addDays, daysUntil, toISODate } from '../lib/dates'
import { getProfile } from './profile'
import { getMembership, getPayments } from './gym'

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

const STORAGE_KEY = 'gym-privacy'
const FAIL = { privacy: false }

// Cuántos días de "gracia" hay entre pedir la eliminación y que se borre de verdad (se puede cancelar)
const DELETION_GRACE_DAYS = 30
const CONFIRMATION_WORD = 'ELIMINAR'

// Los únicos consentimientos que existen. Cualquier otra llave se rechaza.
const DEFAULT_CONSENTS = { promotions: false, reminders: true }

export class PrivacyError extends Error {
  constructor(code, message) {
    super(message)
    this.name = 'PrivacyError'
    this.code = code
  }
}

function readStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

function writeStore(store) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store))
}

function getAccount(store, userId) {
  return store[userId] ?? { consents: { ...DEFAULT_CONSENTS }, deletion: null }
}

// { consents, deletion, membershipEndDate }. membershipEndDate = hasta cuándo vale su membresía, o null si no tiene una vigente.
// La regla "¿vigente?" la decide el servidor (aquí), no la pantalla.
export async function getPrivacy(userId) {
  await wait(500)
  if (FAIL.privacy) throw new Error('No pudimos cargar tu configuración de privacidad.')

  const membership = await getMembership(userId)
  const isActive = membership !== null && daysUntil(membership.endDate) > 0

  return { ...getAccount(readStore(), userId), membershipEndDate: isActive ? membership.endDate : null }
}

// Cambia UN consentimiento. Devuelve la configuración actualizada.
export async function updateConsent(userId, key, value) {
  await wait(400)

  if (!Object.keys(DEFAULT_CONSENTS).includes(key) || typeof value !== 'boolean') {
    throw new PrivacyError('INVALID_DATA', 'No pudimos guardar ese cambio.')
  }

  const store = readStore()
  const account = getAccount(store, userId)
  const updated = { ...account, consents: { ...account.consents, [key]: value } }

  store[userId] = updated
  writeStore(store)

  return updated
}

// El archivo con TUS datos lo arma el servidor. Devuelve { filename, content } (content = texto JSON).
export async function exportMyData(userId) {
  await wait(700)
  if (FAIL.privacy) throw new Error('No pudimos preparar tu archivo.')

  const [profile, membership, payments] = await Promise.all([getProfile(userId), getMembership(userId), getPayments(userId)])
  const { consents } = getAccount(readStore(), userId)

  const data = { exportedAt: new Date().toISOString(), profile, membership, payments, consents }

  return { filename: `gym-mis-datos-${toISODate()}.json`, content: JSON.stringify(data, null, 2) }
}

// Pide eliminar la cuenta. La palabra de confirmación la valida el SERVIDOR (la pantalla solo anticipa).
// No se borra al instante: queda programada y se puede cancelar durante los días de gracia.
export async function requestAccountDeletion(userId, confirmation) {
  await wait(900)

  if (String(confirmation ?? '').trim().toUpperCase() !== CONFIRMATION_WORD) {
    throw new PrivacyError('INVALID_CONFIRMATION', `Escribe ${CONFIRMATION_WORD} para confirmar.`)
  }

  const store = readStore()
  const account = getAccount(store, userId)

  // Si ya estaba pedida, se devuelve la misma (pedirlo dos veces no cambia la fecha)
  if (account.deletion) return account.deletion

  const deletion = { scheduledFor: addDays(toISODate(), DELETION_GRACE_DAYS) }
  store[userId] = { ...account, deletion }
  writeStore(store)

  return deletion
}

export async function cancelAccountDeletion(userId) {
  await wait(600)

  const store = readStore()
  const account = getAccount(store, userId)

  store[userId] = { ...account, deletion: null }
  writeStore(store)
}
