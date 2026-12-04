import { useCallback, useState } from 'react'
import { Download } from 'lucide-react'
import { useAuth } from '../../../../hooks/useAuth'
import { useAsync } from '../../../../hooks/useAsync'
import {
  PrivacyError,
  cancelAccountDeletion,
  exportMyData,
  getPrivacy,
  updateConsent,
} from '../../../../services/privacy'
import { formatDate } from '../../../../lib/dates'
import PageHeader from '../../../../components/PageHeader'
import SwitchRow from '../../../../components/SwitchRow'
import DeleteAccountSheet from '../../../../components/DeleteAccountSheet'
import Skeleton from '../../../../components/Skeleton'
import ErrorState from '../../../../components/ErrorState'

// Qué guardamos y para qué: contenido fijo, no hace falta pedirlo al servidor
const STORED_DATA = [
  { title: 'Tu perfil', detail: 'Nombre, apellido, correo y celular. Para identificarte y escribirte.' },
  { title: 'Tu membresía y pagos', detail: 'Plan, fechas y comprobantes. Para darte acceso y emitir tus recibos.' },
  { title: 'Tu actividad', detail: 'Reservas, entrenamientos, medidas y asistencias. Para mostrarte tu progreso.' },
]

const CONSENTS = [
  { key: 'promotions', label: 'Promociones y novedades', description: 'Ofertas de planes y eventos del gimnasio.' },
  { key: 'reminders', label: 'Recordatorios de clases', description: 'Un aviso antes de cada clase que reservaste.' },
]

function DownloadData({ userId }) {
  const [isDownloading, setIsDownloading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function handleDownload() {
    setIsDownloading(true)
    setMessage('')
    setError('')

    try {
      const file = await exportMyData(userId)

      // El archivo se crea en memoria (Blob), se le da una dirección temporal y se "toca" un enlace invisible
      const blob = new Blob([file.content], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = file.filename
      document.body.appendChild(link)
      link.click()
      link.remove()
      // Se libera la dirección temporal (si no, el archivo se queda ocupando memoria hasta cerrar la pestaña)
      setTimeout(() => URL.revokeObjectURL(url), 1000)

      setMessage('Listo: tu archivo se descargó.')
    } catch {
      setError('No pudimos preparar tu archivo. Inténtalo de nuevo.')
    } finally {
      setIsDownloading(false)
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={handleDownload}
        disabled={isDownloading}
        className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-brand-50 px-6 py-3 font-bold text-brand-700 transition active:scale-95 disabled:opacity-60"
      >
        <Download size={18} aria-hidden="true" />
        {isDownloading ? 'Preparando archivo…' : 'Descargar mis datos'}
      </button>
      {error && (
        <p role="alert" className="mt-3 rounded-2xl bg-red-50 p-3 text-center text-sm font-semibold text-red-700">
          {error}
        </p>
      )}
      {message && (
        <p role="status" className="mt-3 rounded-2xl bg-emerald-50 p-3 text-center text-sm font-semibold text-emerald-700">
          {message}
        </p>
      )}
    </>
  )
}

function PrivacyControls({ userId, privacy, isRefreshing, reload }) {
  const [savingKey, setSavingKey] = useState(null)
  const [consentError, setConsentError] = useState('')
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [isCancelling, setIsCancelling] = useState(false)
  const [cancelError, setCancelError] = useState('')

  async function handleConsent(key, value) {
    setSavingKey(key)
    setConsentError('')

    try {
      await updateConsent(userId, key, value)
    } catch (err) {
      setConsentError(err instanceof PrivacyError ? err.message : 'No pudimos guardar ese cambio. Inténtalo de nuevo.')
    } finally {
      reload()
      setSavingKey(null)
    }
  }

  async function handleCancelDeletion() {
    setIsCancelling(true)
    setCancelError('')

    try {
      await cancelAccountDeletion(userId)
    } catch {
      setCancelError('No pudimos cancelar la eliminación. Inténtalo de nuevo.')
    } finally {
      reload()
      setIsCancelling(false)
    }
  }

  return (
    <div className={isRefreshing ? 'opacity-60 transition-opacity' : 'transition-opacity'}>
      <section className="mt-6">
        <h2 className="mb-3 text-lg font-extrabold">Comunicaciones</h2>
        <div className="divide-y divide-brand-50 overflow-hidden rounded-3xl bg-white ring-1 ring-brand-100">
          {CONSENTS.map((consent) => (
            <SwitchRow
              key={consent.key}
              label={consent.label}
              description={consent.description}
              checked={privacy.consents[consent.key]}
              onChange={(value) => handleConsent(consent.key, value)}
              disabled={savingKey !== null}
            />
          ))}
        </div>
        {consentError && (
          <p role="alert" className="mt-3 rounded-2xl bg-red-50 p-3 text-center text-sm font-semibold text-red-700">
            {consentError}
          </p>
        )}
      </section>

      <section className="mt-6">
        <h2 className="mb-3 text-lg font-extrabold">Tus datos</h2>
        <DownloadData userId={userId} />
      </section>

      <section className="mt-6">
        <h2 className="mb-3 text-lg font-extrabold">Eliminar mi cuenta</h2>

        {privacy.deletion ? (
          <div className="rounded-3xl bg-amber-50 p-5">
            <p role="status" className="font-semibold text-amber-800">
              Tu cuenta se eliminará el {formatDate(privacy.deletion.scheduledFor)}. Hasta entonces puedes cancelar la
              eliminación.
            </p>
            <button
              type="button"
              onClick={handleCancelDeletion}
              disabled={isCancelling}
              className="mt-4 min-h-12 w-full rounded-full bg-white px-6 py-3 font-bold text-amber-800 ring-1 ring-amber-200 transition active:scale-95 disabled:opacity-60"
            >
              {isCancelling ? 'Cancelando…' : 'Cancelar eliminación'}
            </button>
            {cancelError && (
              <p role="alert" className="mt-3 text-center text-sm font-semibold text-red-700">
                {cancelError}
              </p>
            )}
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setIsDeleteOpen(true)}
            className="min-h-12 w-full rounded-full bg-white px-6 py-3 font-bold text-red-600 ring-1 ring-red-100 transition active:scale-95"
          >
            Eliminar mi cuenta
          </button>
        )}
      </section>

      <DeleteAccountSheet
        open={isDeleteOpen}
        userId={userId}
        membershipEndDate={privacy.membershipEndDate}
        onClose={() => setIsDeleteOpen(false)}
        onRequested={reload}
      />
    </div>
  )
}

function Privacidad() {
  const { user } = useAuth()

  const fetchPrivacy = useCallback(() => getPrivacy(user.id), [user.id])
  const { data: privacy, error, isLoading, isRefreshing, reload } = useAsync(fetchPrivacy)

  return (
    <>
      <PageHeader title="Privacidad" />

      <section className="mt-5">
        <h2 className="mb-3 text-lg font-extrabold">Qué datos guardamos</h2>
        <ul className="divide-y divide-brand-50 overflow-hidden rounded-3xl bg-white ring-1 ring-brand-100">
          {STORED_DATA.map((item) => (
            <li key={item.title} className="px-4 py-3">
              <p className="font-bold">{item.title}</p>
              <p className="text-sm text-slate-500">{item.detail}</p>
            </li>
          ))}
        </ul>
      </section>

      {isLoading && (
        <div className="mt-6 space-y-3">
          <Skeleton className="h-36 rounded-3xl" />
          <Skeleton className="h-12 rounded-full" />
          <Skeleton className="h-12 rounded-full" />
        </div>
      )}

      {!isLoading && error && (
        <div className="mt-6">
          <ErrorState message={error} onRetry={reload} />
        </div>
      )}

      {!isLoading && !error && privacy && (
        <PrivacyControls userId={user.id} privacy={privacy} isRefreshing={isRefreshing} reload={reload} />
      )}
    </>
  )
}

export default Privacidad
