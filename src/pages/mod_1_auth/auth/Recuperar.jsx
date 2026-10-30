import { useState } from 'react'
import { Link } from 'react-router'
import { MailCheck } from 'lucide-react'
import AuthLayout from '../../../layouts/AuthLayout'
import FormField from '../../../components/FormField'
import SubmitButton from '../../../components/SubmitButton'
import { validateEmail } from '../../../lib/validators'
import { requestPasswordReset } from '../../../services/auth'

function Recuperar() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isSent, setIsSent] = useState(false)

  function handleChange(event) {
    setEmail(event.target.value)
    setError('')
  }

  function handleBlur() {
    setError(validateEmail(email))
  }

  async function handleSubmit(event) {
    event.preventDefault()

    const emailError = validateEmail(email)
    if (emailError) {
      setError(emailError)
      return
    }

    setIsLoading(true)
    await requestPasswordReset(email)
    setIsLoading(false)
    setIsSent(true)
  }

  return (
    <AuthLayout
      title="Recupera tu contraseña"
      subtitle="Te ayudamos a volver a entrar"
      backTo="/login"
    >
      {isSent ? (
        <div className="rounded-3xl bg-white p-6 text-center ring-1 ring-brand-100">
          <MailCheck size={40} className="inline-block text-brand-600" />
          <h2 className="mt-4 text-lg font-bold">Revisa tu correo</h2>
          <p className="mt-2 text-slate-600">
            Si el correo está registrado, te enviaremos un enlace para restablecer tu contraseña.
          </p>
          <Link
            to="/login"
            className="mt-6 block rounded-full bg-brand-600 px-6 py-4 font-bold text-white transition active:scale-95"
          >
            Volver a iniciar sesión
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <FormField
            label="Correo electrónico"
            name="email"
            type="email"
            value={email}
            onChange={handleChange}
            onBlur={handleBlur}
            error={error}
            placeholder="nombre@correo.com"
            autoComplete="email"
            inputMode="email"
          />

          <SubmitButton isLoading={isLoading}>Enviar enlace</SubmitButton>
        </form>
      )}
    </AuthLayout>
  )
}

export default Recuperar