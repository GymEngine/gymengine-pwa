import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import AuthLayout from '../../../layouts/AuthLayout'
import FormField from '../../../components/FormField'
import SubmitButton from '../../../components/SubmitButton'
import { validateRegister } from '../../../lib/validators'
import { useAuth } from '../../../hooks/useAuth'  
import PasswordStrength from '../../../components/PasswordStrength'

const initialValues = {
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  confirmPassword: '',
  acceptTerms: false,
}

function Registro() {
  const navigate = useNavigate()
  const { register } = useAuth()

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

  async function handleSubmit(event) {
    event.preventDefault()

    const newErrors = validateRegister(values)
    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) return

    setIsLoading(true)
    try {
      await register(values)
      navigate('/inicio', { replace: true })
    } catch (error) {
      setServerError(error.message)
      setIsLoading(false)
    }
  }

  function handleBlur(e) {
    const { name } = e.target
    const fieldErrors = validateRegister(values)
    setErrors({ ...errors, [name]: fieldErrors[name]})
      
  }


  return (
    <AuthLayout title="Crea tu cuenta" subtitle="Empieza a entrenar en minutos">
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {serverError && (
          <div role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {serverError}
          </div>
        )}

        <FormField
          label="Nombres"
          name="firstName"
          value={values.firstName}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.firstName}
          placeholder="Tus nombres"
          autoComplete="given-name"
        />

        <FormField
          label="Apellidos"
          name="lastName"
          value={values.lastName}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.lastName}
          placeholder="Tus apellidos"
          autoComplete="family-name"
        />

        <FormField
          label="Correo electrónico"
          name="email"
          type="email"
          value={values.email}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.email}
          placeholder="nombre@correo.com"
          autoComplete="email"
          inputMode="email"
        />

        <div>
          <FormField
          label="Contraseña"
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
              name="acceptTerms"
              checked={values.acceptTerms}
              onChange={handleChange}
              className="mt-0.5 size-5 shrink-0 accent-brand-600"
            />
            <span>Acepto los términos de uso y la política de privacidad</span>
          </label>
          {errors.acceptTerms && (
            <p className="mt-1.5 text-sm font-medium text-red-600">{errors.acceptTerms}</p>
          )}
        </div>

        <SubmitButton isLoading={isLoading} text={'Creando tu cuenta...'}>Crear cuenta</SubmitButton>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        ¿Ya tienes cuenta?{' '}
        <Link to="/login" className="font-bold text-brand-700">
          Inicia sesión
        </Link>
      </p>
    </AuthLayout>
  )
}

export default Registro