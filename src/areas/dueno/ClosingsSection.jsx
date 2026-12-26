import { useEffect, useState } from 'react'
import CashClosingList from '../../components/CashClosingList'
import ErrorState from '../../components/ErrorState'
import { listCashClosings } from '../../services/reception'

// Historial de cierres de caja. Tiene su propia carga: no depende del período elegido arriba.
function ClosingsSection() {
  const [retryKey, setRetryKey] = useState(0)
  const [result, setResult] = useState({ key: null, closings: [], error: '' })
  const isLoading = result.key !== retryKey

  useEffect(() => {
    let ignore = false

    listCashClosings(10)
      .then((closings) => {
        if (!ignore) setResult({ key: retryKey, closings, error: '' })
      })
      .catch((error) => {
        if (!ignore) setResult({ key: retryKey, closings: [], error: error.message })
      })

    return () => {
      ignore = true
    }
  }, [retryKey])

  if (isLoading) return <p className="text-sm text-slate-500">Cargando cierres…</p>
  if (result.error) return <ErrorState message={result.error} onRetry={() => setRetryKey((current) => current + 1)} />
  if (result.closings.length === 0) return <p className="text-sm text-slate-500">Todavía no hay cierres de caja.</p>
  return <CashClosingList closings={result.closings} />
}

export default ClosingsSection
