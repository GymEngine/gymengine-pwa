import { useEffect, useState } from 'react'

// Pide datos a un servicio y avisa si está cargando o falló. Es el patrón que ya escribíamos a mano en cada pantalla:
//   - "load" debe ser una función ESTABLE (un servicio importado, o una función con useCallback):
//     cuando cambia, se vuelve a pedir. Así cambiar el filtro o el id de la dirección dispara una petición nueva.
//   - El resultado guarda con qué "load" y "retryKey" se pidió; si no coinciden con los actuales, estamos cargando.
//     Así nunca hace falta llamar a setState de forma síncrona dentro del efecto.
//   - Mientras llega la respuesta nueva se sigue devolviendo el dato anterior (la pantalla lo puede atenuar).
export function useRemoteData(load) {
  const [retryKey, setRetryKey] = useState(0)
  const [result, setResult] = useState({ load: null, retryKey: -1, data: null, error: '', errorCode: '' })

  const isLoading = result.load !== load || result.retryKey !== retryKey

  useEffect(() => {
    let ignore = false // si la pantalla ya pidió otra cosa, se descarta esta respuesta tardía

    load()
      .then((data) => {
        if (!ignore) setResult({ load, retryKey, data, error: '', errorCode: '' })
      })
      .catch((error) => {
        if (!ignore) setResult((previous) => ({ load, retryKey, data: previous.data, error: error.message, errorCode: error.code ?? '' }))
      })

    return () => {
      ignore = true
    }
  }, [load, retryKey])

  return {
    data: result.data,
    isLoading,
    error: isLoading ? '' : result.error,
    errorCode: isLoading ? '' : result.errorCode,
    reload: () => setRetryKey((current) => current + 1),
  }
}
