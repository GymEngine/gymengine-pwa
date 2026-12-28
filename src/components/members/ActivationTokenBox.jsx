import { Check, Copy } from 'lucide-react'
import { useState } from 'react'
import { formatDayAndTime } from '../../lib/dates'

// Muestra el token de activación de un solo uso con botón para copiarlo y su fecha de expiración.
function ActivationTokenBox({ token, expiresAt }) {
  const [copied, setCopied] = useState(false)
  const [copyError, setCopyError] = useState('')

  async function handleCopy() {
    setCopyError('')
    try {
      await navigator.clipboard.writeText(token)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      setCopyError('No se pudo copiar automáticamente. Selecciona el código y cópialo manualmente.')
    }
  }

  return (
    <div className="mt-4 rounded-2xl bg-amber-50 p-4 text-left text-amber-950 ring-1 ring-amber-200">
      <p className="text-xs font-bold tracking-wide text-amber-800 uppercase">Token de activación (un solo uso)</p>
      <p className="mt-2 rounded-xl bg-white px-3 py-2.5 font-mono text-sm font-bold break-all text-slate-900 ring-1 ring-amber-200 select-all">
        {token}
      </p>
      {expiresAt && <p className="mt-2 text-xs text-amber-900">Expira el {formatDayAndTime(expiresAt)}.</p>}
      <button
        type="button"
        onClick={handleCopy}
        className="mt-3 flex min-h-10 w-full items-center justify-center gap-2 rounded-full bg-amber-900 px-4 text-sm font-bold text-white transition active:scale-95"
      >
        {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
        {copied ? 'Token copiado' : 'Copiar token'}
      </button>
      {copyError && <p className="mt-2 text-xs font-medium text-red-700">{copyError}</p>}
      <p className="mt-2 text-xs text-amber-900">
        Compártelo solo con el socio para que cree su contraseña en <strong>"Activar mi cuenta"</strong>. Si pierdes este
        mensaje, puedes generar uno nuevo desde la lista de socios.
      </p>
    </div>
  )
}

export default ActivationTokenBox
