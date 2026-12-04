import { useState } from 'react'
import { Check, Circle } from 'lucide-react'
import { useAuth } from '../../../../hooks/useAuth'
import { AuthError, changePassword } from '../../../../services/auth'
import { getPasswordChecks, validatePasswordChange } from '../../../../lib/security'
import PageHeader from '../../../../components/PageHeader'
import PasswordField from '../../../../components/PasswordField'
import PasswordStrength from '../../../../components/PasswordStrength'

const FIELDS = [
  { name: 'current', label: 'Contraseña actual', autoComplete: 'current-password' },
  { name: 'next', label: 'Nueva contraseña', autoComplete: 'new-password' },
  { name: 'confirm', label: 'Repite la nueva contraseña', autoComplete: 'new-password' },
]

const EMPTY = { current: '', next: '', confirm: '' }

function PasswordForm({ userId }) {
  const [values, setValues] = useState(EMPTY)
  const [touched, setTouched] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [serverErrors, setServerErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [savedMessage, setSavedMessage] = useState('')
  // Mensaje de bloqueo que mandó el servidor ('' = no hay bloqueo). La pantalla solo lo muestra: el servidor es quien decide.
  const [lockedMessage, setLockedMessage] = useState('')

  // Derivados: se recalculan en cada render, no se guardan
  const errors = validatePasswordChange(values)
  const checks = getPasswordChecks(values.next)

  function handleChange(name, text) {
    setValues((current) => ({ ...current, [name]: text }))
    setServerErrors((current) => ({ ...current, [name]: undefined }))
    setSavedMessage('')
  }

  function getError(name) {
    const showLocal = touched[name] || submitted
    return (showLocal ? errors[name] : undefined) ?? serverErrors[name]
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitted(true)
    setFormError('')
    setSavedMessage('')

    if (lockedMessage || Object.keys(errors).length > 0) return

    setIsSubmitting(true)

    try {
      await changePassword(userId, values.current, values.next)
      // Por seguridad, las contraseñas NO se quedan escritas en pantalla
      setValues(EMPTY)
      setTouched({})
      setSubmitted(false)
      setServerErrors({})
      setSavedMessage('¡Contraseña actualizada!')
    } catch (err) {
      // La interfaz decide por CÓDIGO, nunca por el texto del mensaje
      if (err instanceof AuthError && err.code === 'TOO_MANY_ATTEMPTS') {
        setLockedMessage(err.message)
      } else if (err instanceof AuthError && err.code === 'WRONG_PASSWORD') {
        setServerErrors({ current: err.message })
      } else if (err instanceof AuthError && (err.code === 'WEAK_PASSWORD' || err.code === 'SAME_PASSWORD')) {
        setServerErrors({ next: err.message })
      } else {
        setFormError('No pudimos cambiar tu contraseña. Inténtalo de nuevo.')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="rounded-3xl bg-white p-5 ring-1 ring-brand-100">
      <fieldset disabled={isSubmitting || lockedMessage !== ''} className="space-y-4">
        {FIELDS.map((field) => (
          <div key={field.name}>
            <PasswordField
              label={field.label}
              autoComplete={field.autoComplete}
              value={values[field.name]}
              onChange={(event) => handleChange(field.name, event.target.value)}
              onBlur={() => setTouched((current) => ({ ...current, [field.name]: true }))}
              error={getError(field.name)}
            />

            {field.name === 'next' && (
              <>
                <PasswordStrength password={values.next} />

                <ul aria-label="Requisitos de la contraseña" className="mt-2 space-y-1">
                  {checks.map((check) => (
                    <li
                      key={check.id}
                      className={`flex items-center gap-2 text-sm ${check.ok ? 'font-semibold text-emerald-700' : 'text-slate-500'}`}
                    >
                      {check.ok ? <Check size={16} aria-hidden="true" /> : <Circle size={16} aria-hidden="true" />}
                      {check.label}
                      <span className="sr-only">{check.ok ? ' (cumplido)' : ' (pendiente)'}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        ))}

        <button
          type="submit"
          className="w-full rounded-full bg-brand-600 px-6 py-4 font-bold text-white transition active:scale-95 disabled:bg-slate-100 disabled:text-slate-500"
        >
          {isSubmitting ? 'Guardando…' : 'Cambiar contraseña'}
        </button>
      </fieldset>

      {lockedMessage && (
        <div className="mt-4 rounded-2xl bg-amber-50 p-4 text-center">
          <p role="alert" className="text-sm font-semibold text-amber-800">
            {lockedMessage}
          </p>
          <button
            type="button"
            onClick={() => setLockedMessage('')}
            className="mt-3 min-h-11 rounded-full bg-white px-5 text-sm font-bold text-amber-800 ring-1 ring-amber-200 transition active:scale-95"
          >
            Intentar de nuevo
          </button>
        </div>
      )}

      {formError && (
        <p role="alert" className="mt-4 rounded-2xl bg-red-50 p-3 text-center text-sm font-semibold text-red-700">
          {formError}
        </p>
      )}
      {savedMessage && (
        <p role="status" className="mt-4 rounded-2xl bg-emerald-50 p-3 text-center text-sm font-semibold text-emerald-700">
          {savedMessage}
        </p>
      )}
    </form>
  )
}

function Seguridad() {
  const { user } = useAuth()

  return (
    <>
      <PageHeader title="Seguridad" />

      <section className="mt-5">
        <h2 className="mb-3 text-lg font-extrabold">Cambiar contraseña</h2>
        <PasswordForm userId={user.id} />
      </section>
    </>
  )
}

export default Seguridad
