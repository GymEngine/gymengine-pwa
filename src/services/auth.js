// SERVICIO TEMPORAL: simula al servidor. En la lección de la API
// reemplazaremos el contenido de estas funciones por llamadas reales a FastAPI.

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export async function login(email, password) {
  await wait(800)

  if (email.trim().toLowerCase() !== 'demo@gym.com' || password !== 'Gym12345') {
    throw new Error('Correo o contraseña incorrectos')
  }

  return { id: 1, firstName: 'Darki', email }
}

export async function register(data) {
  await wait(800)

  if (data.email.trim().toLowerCase() === 'demo@gym.com') {
    throw new Error('Este correo ya está registrado')
  }

  return { id: 2, firstName: data.firstName, email: data.email }
}


export async function requestPasswordReset(_email) {
  return { ok: true }
}