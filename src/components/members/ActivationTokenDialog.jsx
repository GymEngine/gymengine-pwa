import { LoaderCircle } from 'lucide-react'
import { useEffect, useState } from 'react'
import { generateActivationToken } from '../../services/reception'
import Dialog from '../Dialog'
import ErrorState from '../ErrorState'
import ActivationTokenBox from './ActivationTokenBox'

function ActivationTokenDialog({ member, onClose }) {
  const [retryKey, setRetryKey] = useState(0)
  const [result, setResult] = useState({ key: null, token: null, expiresAt: null, error: '' })
  const isLoading = result.key !== retryKey

  useEffect(() => {
    let ignore = false

    generateActivationToken(member.id)
      .then((data) => {
        if (!ignore) {
          setResult({ key: retryKey, token: data.activationToken, expiresAt: data.expiresAt, error: '' })
        }
      })
      .catch((error) => {
        if (!ignore) {
          setResult({ key: retryKey, token: null, expiresAt: null, error: error.message })
        }
      })

    return () => {
      ignore = true
    }
  }, [member.id, retryKey])

  return (
    <Dialog title="Token de activación" onClose={onClose}>
      <p className="text-sm text-slate-600">
        Para <strong>{member.fullName}</strong> ({member.documentType} {member.documentNumber}). Al generar uno nuevo,
        cualquier token anterior sin usar deja de funcionar.
      </p>

      {isLoading && (
        <p role="status" className="mt-5 flex items-center justify-center gap-2 py-6 text-slate-500">
          <LoaderCircle size={20} className="animate-spin" aria-hidden="true" />
          Generando token…
        </p>
      )}

      {!isLoading && result.error && (
        <div className="mt-4">
          <ErrorState message={result.error} onRetry={() => setRetryKey((current) => current + 1)} />
        </div>
      )}

      {!isLoading && result.token && <ActivationTokenBox token={result.token} expiresAt={result.expiresAt} />}

      <button
        type="button"
        onClick={onClose}
        className="mt-5 min-h-12 w-full rounded-full bg-white px-6 font-bold text-brand-700 ring-1 ring-brand-100 transition active:scale-95"
      >
        Listo
      </button>
    </Dialog>
  )
}

export default ActivationTokenDialog
