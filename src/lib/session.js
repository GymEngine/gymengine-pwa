const STORAGE_KEY = 'gym-session'

export function loadSession() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null // si no hay sesión guardada, devuelve null
  } catch {
    return null
  }
}

export function saveSession(user) { //guardar sesion en localStorege
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user))
}

export function clearSession() { //borra sesión de localstorege
  localStorage.removeItem(STORAGE_KEY)
}