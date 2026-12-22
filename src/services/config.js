import { USE_MOCK } from './api'

// Módulos que siguen con datos simulados. Se configura en .env:
//   VITE_MOCK_MODULES=reception,coach,owner
// Cuando la API de un módulo esté lista, se quita de la lista y listo: el resto del código no cambia.
const MOCKED_MODULES = (import.meta.env.VITE_MOCK_MODULES ?? '')
  .split(',')
  .map((name) => name.trim())
  .filter(Boolean)

// Sin VITE_API_URL (modo simulado de desarrollo) TODO es simulado
export function isMocked(moduleName) {
  return USE_MOCK || MOCKED_MODULES.includes(moduleName)
}
