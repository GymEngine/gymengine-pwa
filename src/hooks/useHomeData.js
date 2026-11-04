import { useEffect, useState } from 'react'
import { getHomeData } from '../services/gym' // importa la simulación del servidor

export function useHomeData(userId) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => { // efecto para cargar los datos del usuario cuando el componente se monta o cuando userId o reloadKey cambian
    let ignore = false // variable para ignorar la actualización del estado si el componente se desmonta antes de que la promesa se resuelva

    async function load() {
      setIsLoading(true)
      setError('')
      try {
        const result = await getHomeData(userId)
        if (!ignore) setData(result)
      } catch (err) {
        if (!ignore) setError(err.message)
      } finally {
        if (!ignore) setIsLoading(false)
      }
    }

    load()

    return () => {
      ignore = true
    }
  }, [userId, reloadKey])

  function reload() { // función para recargar los datos del usuario, incrementando reloadkey para forzar la ejecución de useEffect
    setReloadKey((key) => key + 1)
  }

  return { data, error, isLoading, reload }
}