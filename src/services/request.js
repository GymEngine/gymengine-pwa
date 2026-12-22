import { apiRequest } from './api'
import { isMocked } from './config'

// Punto único para pedir datos de un módulo: simulado o real según la configuración.
//   request('reception', '/reception/planes')
// Los servicios se escriben UNA vez contra el contrato de la API; este archivo decide a dónde va la petición.
export async function request(moduleName, endpoint, options) {
  if (isMocked(moduleName)) {
    // import() dinámico: el código de la API falsa solo se descarga si se usa
    const { mockRequest } = await import('./mock/router')
    return mockRequest(endpoint, options)
  }
  return apiRequest(endpoint, options)
}
