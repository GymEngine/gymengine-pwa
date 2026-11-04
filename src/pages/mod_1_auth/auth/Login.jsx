import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router'
import AuthLayout from '../../../layouts/AuthLayout'
import FormField from '../../../components/FormField'
import SubmitButton from '../../../components/SubmitButton'
import { validateLogin } from '../../../lib/validators'
import { useAuth } from '../../../hooks/useAuth' 

function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login } = useAuth()

  const from = location.state?.from?.pathname ?? '/inicio'

  const [values, setValues] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  function handleChange(event) {
    const { name, value } = event.target
    setValues({ ...values, [name]: value })
    setErrors({ ...errors, [name]: undefined })
    setServerError('')
  }



  async function handleSubmit(event) {
    event.preventDefault()

    const newErrors = validateLogin(values)
    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) return

    setIsLoading(true)
    try {
      await login(values.email, values.password)
      navigate(from, { replace: true })
    } catch (error) {
      setServerError(error.message)
      setIsLoading(false)
    }
  }



  function handleBlur(e) {
    const { name } = e.target
    const fieldErrors = validateLogin(values)
    setErrors({ ...errors, [name]: fieldErrors[name]})
    
  }

  return (
    <AuthLayout title="Inicia sesión" subtitle="Qué bueno verte de nuevo 💪">
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {serverError && (
          <div role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {serverError}
          </div>
        )}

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

        <SubmitButton isLoading={isLoading} text={'Entrando...'}>Entrar</SubmitButton>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        ¿Aún no tienes cuenta?{' '}
        <Link to="/registro" className="font-bold text-brand-700">
          Crear cuenta
        </Link>
      </p>
    </AuthLayout>
  )
}

export default Login