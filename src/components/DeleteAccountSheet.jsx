import { useId, useState } from 'react'
import { formatDate } from '../lib/dates'
import { PrivacyError, requestAccountDeletion } from '../services/privacy'
import BottomSheet from './BottomSheet'

const CONFIRMATION_WORD = 'ELIMINAR'

// Dentro de la hoja: se monta solo al abrirla, así lo escrito y el error anterior no se quedan guardados
function DeleteContent({ userId, membershipEndDate, onClose, onRequested }) {
  const inputId = useId()
  const errorId = useId()
  const [confirmation, setConfirmation] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  // La pantalla ANTICIPA (habilita el botón); el servidor DECIDE si la palabra es correcta.
  // El campo MUESTRA mayúsculas (uppercase de CSS) aunque se escriba en minúsculas, así que se compara sin distinguir mayúsculas.
  const canSubmit = confirmation.trim().toUpperCase() === CONFIRMATION_WORD

  async function handleSubmit(event) {
    event.preventDefault()
    if (!canSubmit) return

    setIsSubmitting(true)
    setError('')

    try {
      await requestAccountDeletion(userId, confirmation)
      onClose()
    } catch (err) {
      setError(err instanceof PrivacyError ? err.message : 'No pudimos procesar tu solicitud. Inténtalo de nuevo.')
    } finally {
      onRequested()
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <p className="mt-2 text-slate-500">
        Se eliminarán tu perfil, tu membresía y tu historial. Tienes 30 días para arrepentirte: durante ese tiempo
        puedes cancelar la eliminación desde esta misma pantalla.
      </p>

      {membershipEndDate && (
        <p role="note" className="mt-4 rounded-2xl bg-amber-50 p-3 text-sm font-semibold text-amber-800">
          Tu membresía sigue vigente hasta el {formatDate(membershipEndDate)}. Si eliminas tu cuenta, la pierdes.
        </p>
      )}

      <fieldset disabled={isSubmitting} className="mt-5">
        <label htmlFor={inputId} className="text-sm font-semibold text-slate-600">
          Para confirmar, escribe {CONFIRMATION_WORD}
        </label>
        <input
          id={inputId}
          type="text"
          value={confirmation}
          onChange={(event) => {
            setConfirmation(event.target.value)
            setError('')
          }}
          autoCapitalize="characters"
          autoComplete="off"
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={error ? errorId : undefined}
          className="mt-1 w-full rounded-2xl bg-white px-4 py-3 text-base uppercase ring-1 ring-brand-100 focus:ring-2 focus:ring-red-500 focus:outline-none disabled:bg-slate-50"
        />
        {error && (
          <p id={errorId} role="alert" className="mt-2 text-sm font-semibold text-red-600">
            {error}
          </p>
        )}

        <div className="mt-6 space-y-3">
          <button
            type="submit"
            disabled={!canSubmit}
            className="w-full rounded-full bg-red-600 px-6 py-4 font-bold text-white transition active:scale-95 disabled:bg-slate-100 disabled:text-slate-500"
          >
            {isSubmitting ? 'Procesando…' : 'Eliminar mi cuenta'}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-full bg-brand-50 px-6 py-4 font-bold text-brand-700 transition active:scale-95"
          >
            Cancelar
          </button>
        </div>
      </fieldset>
    </form>
  )
}

// open lo controla el padre
function DeleteAccountSheet({ open, userId, membershipEndDate, onClose, onRequested }) {
  return (
    <BottomSheet open={open} onClose={onClose} title="¿Eliminar tu cuenta?">
      {open && (
        <DeleteContent
          userId={userId}
          membershipEndDate={membershipEndDate}
          onClose={onClose}
          onRequested={onRequested}
        />
      )}
    </BottomSheet>
  )
}

export default DeleteAccountSheet
