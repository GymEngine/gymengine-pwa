import { useEffect, useState } from 'react'
import { listPlans } from '../../services/reception'

// Carga los planes que se pueden vender. Lo usan "Nuevo socio" y "Renovar".
export function usePlans() {
  const [plans, setPlans] = useState([])
  const [error, setError] = useState('')
  const [isReady, setIsReady] = useState(false)
  const [retryKey, setRetryKey] = useState(0)

  useEffect(() => {
    let ignore = false

    listPlans()
      .then((list) => {
        if (ignore) return
        setPlans(list)
        setError('')
        setIsReady(true)
      })
      .catch((caught) => {
        if (!ignore) setError(caught.message)
      })

    return () => {
      ignore = true
    }
  }, [retryKey])

  return { plans, error, isReady, retry: () => setRetryKey((current) => current + 1) }
}
