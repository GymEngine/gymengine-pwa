// El token de acceso (JWT) que entrega la API al iniciar sesión.
// Todo el acceso al token pasa por AQUÍ: si mañana cambia dónde se guarda, solo se toca este archivo.
const TOKEN_KEY = 'gym-token'

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

export function setToken(token) {
  try {
    localStorage.setItem(TOKEN_KEY, token)
  } catch {
    // sin almacenamiento disponible: la sesión no sobrevivirá a una recarga
  }
}

export function clearToken() {
  try {
    localStorage.removeItem(TOKEN_KEY)
  } catch {
    // nada que borrar
  }
}
