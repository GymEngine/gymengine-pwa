import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import AuthLayout from '../../../layouts/AuthLayout'
import FormField from '../../../components/FormField'
import SelectField from '../../../components/SelectField'
import SubmitButton from '../../../components/SubmitButton'
import PasswordStrength from '../../../components/PasswordStrength'
import { useAuth } from '../../../hooks/useAuth'
import { DOCUMENT_TYPE_OPTIONS } from '../../../lib/documents'
import { homeForRole } from '../../../lib/roles'
import { validateActivation } from '../../../lib/validators'

const DOCUMENT_OPTIONS = [{ value: '', label: 'Detectar automáticamente' }, ...DOCUMENT_TYPE_OPTIONS]

const initialValues = {
  identifier: '',
  documentType: '',
  activationToken: '',
  password: '',
  confirmPassword: '',
  acceptsPrivacy: false,
}

function ActivarCuenta() {
  const navigate = useNavigate()
  const { activateAccount } = useAuth()

  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  function handleChange(event) {
    const { name, value, type, checked } = event.target
    setValues({ ...values, [name]: type === 'checkbox' ? checked : value })
    setErrors({ ...errors, [name]: undefined })
    setServerError('')
  }

  function handleBlur(event) {
    const { name } = event.target
    setErrors({ ...errors, [name]: validateActivation(values)[name] })
  }

  async function handleSubmit(event) {
    event.preventDefault()

    const newErrors = validateActivation(values)
    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) return

    setIsLoading(true)
    try {
      const activatedUser = await activateAccount(values)
      navigate(homeForRole(activatedUser.role), { replace: true })
    } catch (error) {
      setServerError(error.message)
      setIsLoading(false)
    }
  }

  return (
    <AuthLayout
      title="Activa tu cuenta"
      subtitle="Usa el DNI o correo con el que te registraron en recepción"
      backTo="/login"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {serverError && (
          <div role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {serverError}
          </div>
        )}

        <FormField
          label="Correo o DNI"
          name="identifier"
          value={values.identifier}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.identifier}
          placeholder="Tu DNI o correo"
          autoComplete="username"
        />

        <SelectField
          label="Tipo de documento (opcional)"
          name="documentType"
          value={values.documentType}
          onChange={handleChange}
          options={DOCUMENT_OPTIONS}
        />

        <FormField
          label="Token de activación"
          name="activationToken"
          value={values.activationToken}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.activationToken}
          placeholder="Pega el código que te entregó recepción"
          autoComplete="one-time-code"
        />

        <div>
          <FormField
            label="Crea tu contraseña"
            name="password"
            type="password"
            value={values.password}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errors.password}
            placeholder="Mínimo 8 caracteres"
            autoComplete="new-password"
          />
          <PasswordStrength password={values.password} />
        </div>

        <FormField
          label="Confirmar contraseña"
          name="confirmPassword"
          type="password"
          value={values.confirmPassword}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.confirmPassword}
          placeholder="Repite tu contraseña"
          autoComplete="new-password"
        />

        <div>
          <label className="flex items-start gap-3 text-sm text-slate-600">
            <input
              type="checkbox"
              name="acceptsPrivacy"
              checked={values.acceptsPrivacy}
              onChange={handleChange}
              className="mt-0.5 size-5 shrink-0 accent-brand-600"
            />
            <span>
              Autorizo el tratamiento de mis datos personales conforme a la Ley N.° 29733 (Ley de Protección de Datos
              Personales).
            </span>
          </label>
          {errors.acceptsPrivacy && (
            <p className="mt-1.5 text-sm font-medium text-red-600">{errors.acceptsPrivacy}</p>
          )}
        </div>

        <SubmitButton isLoading={isLoading} text="Activando tu cuenta...">
          Activar mi cuenta
        </SubmitButton>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        ¿Ya activaste tu cuenta?{' '}
        <Link to="/login" className="font-bold text-brand-700">
          Inicia sesión
        </Link>
      </p>
    </AuthLayout>
  )
}

export default ActivarCuenta
