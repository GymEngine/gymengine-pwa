import { clearToken, getToken } from '../lib/token'

// URL base de la API, desde el archivo .env (sin barra final)
const API_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '')

// Solo en desarrollo: sin VITE_API_URL la app usa los servicios simulados ("modo mock").
export const USE_MOCK = import.meta.env.DEV && API_URL === ''

// Render (plan gratis) duerme el servidor: despertarlo puede tardar 30-60 s
const DEFAULT_TIMEOUT_MS = 45000

// Mensajes amables por código. La pantalla decide por CÓDIGO; el mensaje es el texto de respaldo.
const ERROR_MESSAGES = {
  NO_API_URL: 'La aplicación no está configurada para conectarse al servidor.',
  NETWORK_ERROR: 'No pudimos conectar con el servidor. Revisa tu internet e inténtalo de nuevo.',
  TIMEOUT: 'El servidor está tardando en responder. Inténtalo de nuevo en unos segundos.',
  UNAUTHENTICATED: 'Tu sesión terminó. Inicia sesión de nuevo.',
  GYM_SUSPENDED: 'La suscripción de este gimnasio está suspendida. Comunícate con administración.',
  FORBIDDEN: 'No tienes permiso para hacer esto.',
  NOT_FOUND: 'No encontramos lo que buscas.',
  CONFLICT: 'Esa acción ya se realizó o choca con otro cambio.',
  INVALID_DATA: 'Revisa los datos e inténtalo de nuevo.',
  TOO_MANY_REQUESTS: 'Demasiados intentos. Espera un momento e inténtalo de nuevo.',
  SERVER_ERROR: 'Tuvimos un problema de nuestro lado. Inténtalo de nuevo en unos minutos.',
  UNKNOWN: 'Algo salió mal. Inténtalo de nuevo.',
}

// Error tipado: la interfaz decide por `code`, nunca comparando mensajes.
export class ApiError extends Error {
  constructor(code, message, { status = 0, fields = {}, detail = null } = {}) {
    super(message ?? ERROR_MESSAGES[code] ?? ERROR_MESSAGES.UNKNOWN)
    this.name = 'ApiError'
    this.code = code // 'NETWORK_ERROR', 'UNAUTHENTICATED', 'NOT_FOUND', ...
    this.status = status // estado HTTP (0 si no hubo respuesta)
    this.fields = fields // errores por campo (solo en 422): { password: '...' }
    this.detail = detail // lo que mandó el servidor, solo para depurar (no se muestra)
  }
}

// Qué hacer cuando una petición CON sesión recibe 401 (token vencido o inválido).
// AuthProvider lo registra: así api.js no necesita conocer a React.
let onUnauthorized = null
export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler
}

function codeFromStatus(status) {
  if (status === 400 || status === 422) return 'INVALID_DATA'
  if (status === 401) return 'UNAUTHENTICATED'
  if (status === 402) return 'GYM_SUSPENDED'
  if (status === 403) return 'FORBIDDEN'
  if (status === 404) return 'NOT_FOUND'
  if (status === 409) return 'CONFLICT'
  if (status === 429) return 'TOO_MANY_REQUESTS'
  if (status >= 500) return 'SERVER_ERROR'
  return 'UNKNOWN'
}

// FastAPI manda los errores de validación (422) como lista: [{ loc: ['body', 'password'], msg, type }]
function fieldsFrom(detail) {
  const fields = {}
  if (!Array.isArray(detail)) return fields
  for (const item of detail) {
    const name = Array.isArray(item?.loc) ? item.loc[item.loc.length - 1] : null
    if (typeof name === 'string') fields[name] = item.msg
  }
  return fields
}

function buildError(status, data) {
  const detail = data?.detail ?? null
  const hasCustomError = detail !== null && typeof detail === 'object' && !Array.isArray(detail)

  // Si el servidor algún día manda { detail: { code, message } }, lo respetamos
  const code = hasCustomError && typeof detail.code === 'string' ? detail.code : codeFromStatus(status)
  const serverMessage = hasCustomError && typeof detail.message === 'string' ? detail.message : null
  const stringDetail = typeof detail === 'string' && detail.trim() !== '' && [400, 402, 409].includes(status)
    ? detail.trim()
    : null

  return new ApiError(code, stringDetail ?? ERROR_MESSAGES[code] ?? serverMessage ?? ERROR_MESSAGES.UNKNOWN, {
    status,
    fields: fieldsFrom(detail),
    detail,
  })
}

// Hace una petición a la API. Devuelve el JSON (o null si no hay cuerpo) y lanza ApiError si falla.
//   apiRequest('/auth/me')
//   apiRequest('/auth/login', { method: 'POST', body: { ... }, auth: false })
export async function apiRequest(endpoint, { method = 'GET', body, auth = true, timeoutMs = DEFAULT_TIMEOUT_MS } = {}) {
  if (API_URL === '') throw new ApiError('NO_API_URL')

  const token = auth ? getToken() : null
  const headers = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  // AbortController corta la petición si tarda demasiado
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)

  let response
  let data = null
  try {
    response = await fetch(`${API_URL}${endpoint}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    })
    if (response.status !== 204) {
      data = await response.json().catch(() => null)
    }
  } catch (error) {
    throw new ApiError(error?.name === 'AbortError' ? 'TIMEOUT' : 'NETWORK_ERROR')
  } finally {
    clearTimeout(timer)
  }

  if (!response.ok) {
    // 401 con token = la sesión ya no vale: se limpia y se avisa a la app
    if (response.status === 401 && token) {
      clearToken()
      if (onUnauthorized) onUnauthorized()
    }
    throw buildError(response.status, data)
  }

  return data
}
