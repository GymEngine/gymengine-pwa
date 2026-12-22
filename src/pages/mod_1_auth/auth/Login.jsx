import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import AuthLayout from '../../../layouts/AuthLayout'
import FormField from '../../../components/FormField'
import SubmitButton from '../../../components/SubmitButton'
import { useAuth } from '../../../hooks/useAuth'
import { homeForRole } from '../../../lib/roles'
import { validateLogin } from '../../../lib/validators'

function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login, sessionExpired } = useAuth()
  const from = location.state?.from?.pathname ?? null

  const [values, setValues] = useState({ identifier: '', password: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  function handleChange(event) {
    const { name, value } = event.target
    setValues({ ...values, [name]: value })
    setErrors({ ...errors, [name]: undefined })
    setServerError('')
  }

  function handleBlur(event) {
    const { name } = event.target
    setErrors({ ...errors, [name]: validateLogin(values)[name] })
  }

  async function handleSubmit(event) {
    event.preventDefault()

    const newErrors = validateLogin(values)
    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) return

    setIsLoading(true)
    try {
      const loggedUser = await login(values.identifier, values.password)
      navigate(from ?? homeForRole(loggedUser.role), { replace: true })
    } catch (error) {
      setServerError(error.message)
      setIsLoading(false)
    }
  }

  return (
    <AuthLayout title="Inicia sesión" subtitle="Qué bueno verte de nuevo 💪">
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {sessionExpired && !serverError && (
          <div role="status" className="rounded-2xl bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800">
            Tu sesión terminó. Inicia sesión de nuevo.
          </div>
        )}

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

        <FormField
          label="Contraseña"
          name="password"
          type="password"
          value={values.password}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.password}
          placeholder="Tu contraseña"
          autoComplete="current-password"
        />

        <div className="text-right">
          <Link to="/recuperar" className="text-sm font-semibold text-brand-700">
            ¿Olvidaste tu contraseña?
          </Link>
        </div>

        <SubmitButton isLoading={isLoading} text="Entrando...">Entrar</SubmitButton>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        ¿Primera vez aquí?{' '}
        <Link to="/activar-cuenta" className="font-bold text-brand-700">
          Activa tu cuenta
        </Link>
      </p>
    </AuthLayout>
  )
}

export default Login
