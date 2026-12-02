// SERVICIO TEMPORAL: simula al servidor. En la lección de la API
// reemplazaremos el contenido de estas funciones por llamadas reales a FastAPI.

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export async function login(email, password) {
  await wait(800)

  if (email.trim().toLowerCase() !== 'demo@gym.com' || password !== 'Gym12345') {
    throw new Error('Correo o contraseña incorrectos')
  }

  return { id: 1, firstName: 'Darki', lastName: 'Demo', email }
}

export async function register(data) {
  await wait(800)

  if (data.email.trim().toLowerCase() === 'demo@gym.com') {
    throw new Error('Este correo ya está registrado')
  }

  return { id: 2, firstName: data.firstName, lastName: data.lastName ?? '', email: data.email }
}


// eslint-disable-next-line no-unused-vars -- mock: con FastAPI el correo se enviará al backend
export async function requestPasswordReset(_email) {
  await wait(800)

  // Responde SIEMPRE igual, exista o no el correo: así nadie puede
  // averiguar qué correos tienen cuenta. El servidor real enviará el
  // enlace solo si el correo existe, pero la respuesta no lo revela.
  return { ok: true }
}