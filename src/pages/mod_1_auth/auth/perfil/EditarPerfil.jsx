import { useCallback, useState } from 'react'
import { useAuth } from '../../../../hooks/useAuth'
import { useAsync } from '../../../../hooks/useAsync'
import { ProfileError, getProfile, updateProfile } from '../../../../services/profile'
import { validateProfile } from '../../../../lib/profile'
import PageHeader from '../../../../components/PageHeader'
import TextField from '../../../../components/TextField'
import Skeleton from '../../../../components/Skeleton'
import ErrorState from '../../../../components/ErrorState'

const FIELDS = [
  { name: 'firstName', label: 'Nombre', autoComplete: 'given-name' },
  { name: 'lastName', label: 'Apellido', autoComplete: 'family-name' },
  { name: 'phone', label: 'Celular', optional: true, autoComplete: 'tel', inputMode: 'tel', maxLength: 15 },
]

// initial = lo que hay guardado. `edits` guarda SOLO lo que la persona escribió; el resto se deriva.
function ProfileForm({ initial, onSaved }) {
  const { user, updateUser } = useAuth()
  const [edits, setEdits] = useState({})
  const [touched, setTouched] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [serverErrors, setServerErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [savedMessage, setSavedMessage] = useState('')

  // Datos derivados: se recalculan en cada render
  const values = { ...initial, ...edits }
  const errors = validateProfile(values)
  const isDirty = FIELDS.some((field) => values[field.name] !== initial[field.name])

  function handleChange(field, text) {
    setEdits((current) => ({ ...current, [field.name]: text }))
    setServerErrors((current) => ({ ...current, [field.name]: undefined }))
    setSavedMessage('')
  }

  function getError(field) {
    const showLocal = touched[field.name] || submitted
    return (showLocal ? errors[field.name] : undefined) ?? serverErrors[field.name]
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitted(true)
    setFormError('')

    if (Object.keys(errors).length > 0) return

    setIsSubmitting(true)

    try {
      const profile = await updateProfile(user.id, values)
      // El nombre también vive en la sesión (el saludo de Inicio): se actualiza para que no quede desfasado
      updateUser({ firstName: profile.firstName, lastName: profile.lastName })
      // Mostramos lo que el servidor realmente guardó (ya sin espacios de más)
      setEdits(profile)
      setSavedMessage('¡Perfil actualizado!')
      setTouched({})
      setSubmitted(false)
    } catch (err) {
      if (err instanceof ProfileError && err.code === 'INVALID_DATA') {
        setServerErrors(err.fields)
      } else {
        setFormError(err instanceof ProfileError ? err.message : 'No pudimos guardar tu perfil. Inténtalo de nuevo.')
      }
    } finally {
      onSaved()
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="rounded-3xl bg-white p-5 ring-1 ring-brand-100">
      <fieldset disabled={isSubmitting} className="space-y-4">
        {FIELDS.map((field) => (
          <TextField
            key={field.name}
            label={field.label}
            optional={field.optional}
            autoComplete={field.autoComplete}
            inputMode={field.inputMode}
            maxLength={field.maxLength ?? 40}
            value={values[field.name]}
            onChange={(event) => handleChange(field, event.target.value)}
            onBlur={() => setTouched((current) => ({ ...current, [field.name]: true }))}
            error={getError(field)}
          />
        ))}

        <TextField
          label="Correo"
          value={user.email}
          readOnly
          disabled
          hint="Por ahora el correo no se puede cambiar desde aquí."
        />

        <button
          type="submit"
          disabled={!isDirty}
          className="w-full rounded-full bg-brand-600 px-6 py-4 font-bold text-white transition active:scale-95 disabled:bg-slate-100 disabled:text-slate-500"
        >
          {isSubmitting ? 'Guardando…' : 'Guardar cambios'}
        </button>
      </fieldset>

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

function EditarPerfil() {
  const { user } = useAuth()

  const fetchProfile = useCallback(() => getProfile(user.id), [user.id])
  const { data: profile, error, isLoading, isRefreshing, reload } = useAsync(fetchProfile)

  // Si todavía no hay perfil guardado (null), el formulario parte de lo que se sabe de la sesión
  const initial = {
    firstName: profile?.firstName ?? user.firstName ?? '',
    lastName: profile?.lastName ?? user.lastName ?? '',
    phone: profile?.phone ?? '',
  }

  return (
    <>
      <PageHeader title="Editar perfil" />

      <div className="mt-5">
        {isLoading && <Skeleton className="h-96 rounded-3xl" />}

        {!isLoading && error && <ErrorState message={error} onRetry={reload} />}

        {!isLoading && !error && (
          <div className={isRefreshing ? 'opacity-60 transition-opacity' : 'transition-opacity'}>
            <ProfileForm initial={initial} onSaved={reload} />
          </div>
        )}
      </div>
    </>
  )
}

export default EditarPerfil