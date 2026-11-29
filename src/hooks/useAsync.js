import { useEffect, useState } from 'react'

export function useAsync(asyncFn, refreshKey = 0) { // hook personalizado para manejar operaciones asincronas y su estado (cargando, error, datos)
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [hasLoaded, setHasLoaded] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)
  const [errorCode, setErrorCode] = useState('')

  useEffect(() => {
    let ignore = false

    async function load() {
      setError('')
      setErrorCode('')
      setIsLoading(true)
      setError('')
      try {
        const result = await asyncFn()
        if (!ignore) {
          setData(result)
          setHasLoaded(true)
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message)
          setErrorCode(err.code ?? '')
          setData(null)
          setHasLoaded(false)
        }
      } finally {
        if (!ignore) setIsLoading(false)
      }
    }

    load()

    return () => {
      ignore = true
    }
  }, [asyncFn, refreshKey, reloadKey])

  function reload() {
    setReloadKey((key) => key + 1)
  }

  return {
    data,
    error,
    errorCode,
    isLoading: isLoading && !hasLoaded,
    isRefreshing: isLoading && hasLoaded,
    reload,
  }
}