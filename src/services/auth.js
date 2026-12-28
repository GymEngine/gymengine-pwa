import { apiRequest, ApiError, USE_MOCK } from './api'
import { clearToken, getToken, setToken } from '../lib/token'
import { clearSession, loadSession, saveSession } from '../lib/session'
import { validateNewPassword } from '../lib/security'

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

// Código del gimnasio (opcional). Solo hace falta si una misma cuenta pertenece a varios gimnasios.
const GYM_CODE = import.meta.env.VITE_GYM_CODE ?? ''

// ============ PARTE SIMULADA (modo mock y funciones que aún no tienen endpoint) ============

// Contraseñas del MOCK. Viven SOLO en memoria (nunca en localStorage): al recargar la página vuelven a su valor inicial.
// Con FastAPI el servidor guardará un hash de la contraseña en la base de datos, jamás la contraseña en claro.
const passwords = { 1: 'Gym12345' }

// Intentos fallidos al cambiar la contraseña, por usuario. TAMBIÉN en memoria (mock): con FastAPI viven en el servidor/base de datos.
// El contador debe vivir en el SERVIDOR: si viviera en el navegador, quien ataca lo reinicia recargando la página.
const MAX_FAILED_ATTEMPTS = 5
const LOCK_MINUTES = 15
const failedAttempts = {} // { [userId]: { count, lockedUntil } }  (lockedUntil en milisegundos, o 0)

// Error con código: la interfaz decide por `code`, nunca comparando mensajes.
// `retryInMinutes`: cuántos minutos faltan para poder reintentar (solo en TOO_MANY_ATTEMPTS).
export class AuthError extends Error {
  constructor(code, message, retryInMinutes = null) {
    super(message)
    this.name = 'AuthError'
    this.code = code
    this.retryInMinutes = retryInMinutes
  }
}

function lockedError(msLeft) {
  const minutes = Math.ceil(msLeft / 60000)
  return new AuthError(
    'TOO_MANY_ATTEMPTS',
    `Demasiados intentos. Vuelve a intentarlo en ${minutes} ${minutes === 1 ? 'minuto' : 'minutos'}.`,
    minutes
  )
}

const MOCK_GYM = { id: 'mock-gym', name: 'Gym Demo', code: 'gym-demo' }

// Personal de ejemplo para probar cada pantalla sin API (todos con la contraseña STAFF_PASSWORD)
const STAFF_PASSWORD = 'Gym12345'
const MOCK_STAFF = {
  'recepcion@gym.com': { id: 'mock-recepcion', firstName: 'Rosa', lastName: 'Recepción', role: 'RECEPTIONIST' },
  'coach@gym.com': { id: 'mock-coach', firstName: 'Carlos', lastName: 'Coach', role: 'TRAINER' },
  'dueno@gym.com': { id: 'mock-dueno', firstName: 'Elena', lastName: 'Dueña', role: 'GYM_OWNER' },
}

async function mockLogin(identifier, password) {
  await wait(800)

  const email = identifier.trim().toLowerCase()
  const staff = MOCK_STAFF[email]
  const isMember = email === 'demo@gym.com' && passwords[1] === password
  const isStaff = staff !== undefined && password === STAFF_PASSWORD

  if (!isMember && !isStaff) {
    throw new ApiError('INVALID_CREDENTIALS', 'Correo, DNI o contraseña incorrectos.')
  }

  const user = isStaff
    ? { ...staff, email, gym: MOCK_GYM }
    : { id: 1, firstName: 'Darki', lastName: 'Demo', email, role: 'MEMBER', gym: MOCK_GYM }
  saveSession(user)
  return user
}

async function mockActivate(identifier, password) {
  await wait(800)

  if (identifier.trim().toLowerCase() === 'demo@gym.com') {
    throw new ApiError('ACTIVATION_FAILED', 'No pudimos activar tu cuenta. Revisa tus datos o pide ayuda en recepción.')
  }

  if (typeof password === 'string') passwords[2] = password
  const user = { id: 2, firstName: 'Socio', lastName: 'Nuevo', email: identifier.trim(), role: 'MEMBER', gym: MOCK_GYM }
  saveSession(user)
  return user
}

// Cambiar la contraseña de la cuenta. El navegador manda la actual y la nueva; el servidor decide.
// (userId llega como parámetro SOLO en el mock: con FastAPI saldrá del token.)
export async function changePassword(userId, currentPassword, newPassword) {
  await wait(800)

  // 1.º el bloqueo: mientras dure, NI SIQUIERA se mira la contraseña (si no, un atacante sabría cuándo acertó)
  const attempts = failedAttempts[userId] ?? { count: 0, lockedUntil: 0 }
  const msLeft = attempts.lockedUntil - Date.now()
  if (msLeft > 0) throw lockedError(msLeft)

  // Si el mock no conoce la contraseña (p. ej. cuenta registrada antes de recargar la página o usuario real de API)
  // NO se puede verificar: se rechaza. Ante la duda, el servidor dice que no.
  if (passwords[userId] === undefined || currentPassword !== passwords[userId]) {
    // Cuenta el fallo. Si llega al máximo, se bloquea YA (este mismo intento ya recibe el aviso) y el contador vuelve a 0
    const count = attempts.count + 1
    if (count >= MAX_FAILED_ATTEMPTS) {
      failedAttempts[userId] = { count: 0, lockedUntil: Date.now() + LOCK_MINUTES * 60000 }
      throw lockedError(LOCK_MINUTES * 60000)
    }
    failedAttempts[userId] = { count, lockedUntil: 0 }
    throw new AuthError('WRONG_PASSWORD', 'La contraseña actual no es correcta.')
  }

  // Acertó la actual: los fallos anteriores ya no cuentan
  failedAttempts[userId] = { count: 0, lockedUntil: 0 }

  // El servidor vuelve a validar las reglas aunque el formulario ya lo hizo
  if (typeof newPassword !== 'string' || validateNewPassword(newPassword)) {
    throw new AuthError('WEAK_PASSWORD', 'La nueva contraseña no cumple los requisitos.')
  }

  if (newPassword === currentPassword) {
    throw new AuthError('SAME_PASSWORD', 'La nueva contraseña debe ser distinta de la actual.')
  }

  passwords[userId] = newPassword
  // Con un backend real aquí también se cerrarían las demás sesiones abiertas de la cuenta.
}

// eslint-disable-next-line no-unused-vars -- mock: con FastAPI el correo se enviará al backend
export async function requestPasswordReset(_email) {
  await wait(800)

  // Responde SIEMPRE igual, exista o no el correo: así nadie puede
  // averiguar qué correos tienen cuenta. El servidor real enviará el
  // enlace solo si el correo existe, pero la respuesta no lo revela.
  return { ok: true }
}

// ============ PARTE REAL (API) ============

// Traduce la respuesta de la API (nombres en español, anidada) a la forma que usa la app.
// SOLO AQUÍ se conocen los nombres de la API: las pantallas usan firstName, role, gym...
function toUser(me) {
  return {
    id: me.id,
    firstName: me.nombres,
    lastName: me.apellidos,
    email: me.email,
    role: me.contexto.rol,
    gym: {
      id: me.contexto.gimnasio_id,
      name: me.contexto.gimnasio_nombre,
      code: me.contexto.gimnasio_codigo,
    },
  }
}

// Quita espacios; los correos van en minúsculas (el DNI se deja tal cual)
function normalizeIdentifier(identifier) {
  const value = identifier.trim()
  return value.includes('@') ? value.toLowerCase() : value
}

export async function login(identifier, password) {
  if (USE_MOCK) return mockLogin(identifier, password)

  try {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      auth: false,
      body: {
        identificador: normalizeIdentifier(identifier),
        password,
        ...(GYM_CODE ? { gimnasio_codigo: GYM_CODE } : {}),
      },
    })

    setToken(data.access_token)
    clearSession() // borra la sesión vieja del modo simulado, si existiera
    return toUser(data.usuario) // el login ya trae al usuario: no hace falta pedir /auth/me
  } catch (error) {
    // En el login, un 401 no es "sesión vencida": son credenciales incorrectas
    if (error instanceof ApiError && error.code === 'UNAUTHENTICATED') {
      throw new ApiError('INVALID_CREDENTIALS', 'Correo, DNI o contraseña incorrectos.', { status: error.status })
    }
    throw error
  }
}

// Errores con los que NO decimos el motivo exacto (así nadie descubre qué DNI o correos existen)
const ACTIVATION_REJECTED = ['NOT_FOUND', 'CONFLICT', 'INVALID_DATA', 'UNAUTHENTICATED', 'FORBIDDEN']

// Primera vez del socio: recepción creó su cuenta; aquí define su contraseña y acepta el tratamiento de datos.
export async function activateAccount({ identifier, documentType, activationToken, password, acceptsPrivacy }) {
  if (USE_MOCK) return mockActivate(identifier, password)

  try {
    await apiRequest('/auth/activar-cuenta', {
      method: 'POST',
      auth: false,
      body: {
        identificador: normalizeIdentifier(identifier),
        ...(documentType ? { tipo_documento: documentType } : {}),
        activation_token: activationToken.trim(),
        password,
        acepta_datos_ley_29733: acceptsPrivacy,
      },
    })
  } catch (error) {
    if (error instanceof ApiError && ACTIVATION_REJECTED.includes(error.code)) {
      throw new ApiError('ACTIVATION_FAILED', 'No pudimos activar tu cuenta. Revisa tus datos o pide ayuda en recepción.', {
        status: error.status,
      })
    }
    throw error
  }

  return login(identifier, password)
}

// Al abrir la app: ¿hay una sesión guardada? Devuelve el usuario o null.
// Si el servidor no responde (red, timeout, 500) LANZA el error: no es lo mismo que "no hay sesión".
export async function restoreSession() {
  if (USE_MOCK) {
    const saved = loadSession()
    return saved ? { role: 'MEMBER', ...saved } : null // las sesiones viejas no traían rol
  }

  clearSession() // borra la sesión vieja del modo simulado, si existiera
  if (!getToken()) return null

  try {
    return toUser(await apiRequest('/auth/me'))
  } catch (error) {
    // Token vencido o inválido: no hay sesión (api.js ya borró el token si fue 401)
    if (error instanceof ApiError && (error.code === 'UNAUTHENTICATED' || error.code === 'FORBIDDEN')) {
      clearToken()
      return null
    }
    throw error
  }
}

// Guarda el usuario de la sesión. Solo el modo simulado lo necesita: con la API, el servidor es la fuente de verdad.
export function saveUser(user) {
  if (USE_MOCK) saveSession(user)
}

export function logout() {
  clearToken()
  clearSession()
}
