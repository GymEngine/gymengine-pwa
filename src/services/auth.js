// SERVICIO TEMPORAL: simula al servidor. En la lección de la API
// reemplazaremos el contenido de estas funciones por llamadas reales a FastAPI.

import { validateNewPassword } from '../lib/security'

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

// Contraseñas del MOCK. Viven SOLO en memoria (nunca en localStorage): al recargar la página vuelven a su valor inicial.
// Con FastAPI el servidor guardará un hash de la contraseña en la base de datos, jamás la contraseña en claro.
const passwords = { 1: 'Gym12345' }

// Error con código: la interfaz decide por `code`, nunca comparando mensajes
export class AuthError extends Error {
  constructor(code, message) {
    super(message)
    this.name = 'AuthError'
    this.code = code
  }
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

  // Si el mock no conoce la contraseña (p. ej. cuenta registrada antes de recargar la página) NO se puede verificar:
  // se rechaza. Ante la duda, el servidor dice que no.
  if (passwords[userId] === undefined || currentPassword !== passwords[userId]) {
    throw new AuthError('WRONG_PASSWORD', 'La contraseña actual no es correcta.')
  }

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
