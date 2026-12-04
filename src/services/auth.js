// SERVICIO TEMPORAL: simula al servidor. En la lección de la API
// reemplazaremos el contenido de estas funciones por llamadas reales a FastAPI.

import { validateNewPassword } from '../lib/security'

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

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
  return new AuthError('TOO_MANY_ATTEMPTS', `Demasiados intentos. Vuelve a intentarlo en ${minutes} ${minutes === 1 ? 'minuto' : 'minutos'}.`, minutes)
}

export async function login(email, password) {
  await wait(800)

  if (email.trim().toLowerCase() !== 'demo@gym.com' || password !== passwords[1]) {
    throw new Error('Correo o contraseña incorrectos')
  }

  return { id: 1, firstName: 'Darki', lastName: 'Demo', email }
}

export async function register(data) {
  await wait(800)

  if (data.email.trim().toLowerCase() === 'demo@gym.com') {
    throw new Error('Este correo ya está registrado')
  }

  if (typeof data.password === 'string') passwords[2] = data.password

  return { id: 2, firstName: data.firstName, lastName: data.lastName ?? '', email: data.email }
}

// Cambiar la contraseña de la cuenta. El navegador manda la actual y la nueva; el servidor decide.
// (userId llega como parámetro SOLO en el mock: con FastAPI saldrá del token.)
export async function changePassword(userId, currentPassword, newPassword) {
  await wait(800)

  // 1.º el bloqueo: mientras dure, NI SIQUIERA se mira la contraseña (si no, un atacante sabría cuándo acertó)
  const attempts = failedAttempts[userId] ?? { count: 0, lockedUntil: 0 }
  const msLeft = attempts.lockedUntil - Date.now()
  if (msLeft > 0) throw lockedError(msLeft)

  // Si el mock no conoce la contraseña (p. ej. cuenta registrada antes de recargar la página) NO se puede verificar:
  // se rechaza. Ante la duda, el servidor dice que no.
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
