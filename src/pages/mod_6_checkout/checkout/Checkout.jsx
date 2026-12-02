import { useCallback, useState } from 'react'
import { Link, useParams } from 'react-router'
import { CircleCheck } from 'lucide-react'
import { useAuth } from '../../../hooks/useAuth'
import { useAsync } from '../../../hooks/useAsync'
import { GymError, getCheckoutSummary, purchasePlan } from '../../../services/gym'
import { formatMoney } from '../../../lib/billing'
import { formatDate } from '../../../lib/dates'
import PageHeader from '../../../components/PageHeader'
import PaymentMethodPicker from '../../../components/PaymentMethodPicker'
import Skeleton from '../../../components/Skeleton'
import ErrorState from '../../../components/ErrorState'

function CheckoutForm({ summary, userId, onPaid }) {
  const { plan } = summary
  const [method, setMethod] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [formError, setFormError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Derivado: el error del método se ve solo después de intentar pagar sin elegir
  const methodError = submitted && method === '' ? 'Elige un método de pago.' : ''

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitted(true)
    setFormError('')

    if (method === '') return

    setIsSubmitting(true)

    try {
      // Solo mandamos QUÉ plan y CON QUÉ método. El precio y las fechas los decide el servidor.
      const result = await purchasePlan(userId, plan.id, method)
      onPaid(result)
    } catch (err) {
      setFormError(err instanceof GymError ? err.message : 'No pudimos procesar tu pago. Inténtalo de nuevo.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <section className="rounded-3xl bg-white p-5 ring-1 ring-brand-100">
        <h2 className="text-sm font-semibold text-slate-500">Resumen</h2>
        <div className="mt-2 flex items-start justify-between gap-3">
          <div>
            <p className="text-lg font-extrabold">{plan.name}</p>
            <p className="text-sm text-slate-500">{plan.days} días de acceso</p>
          </div>
          <p className="text-xl font-extrabold text-brand-700">{formatMoney(plan.priceCents)}</p>
        </div>
        <p className="mt-3 rounded-2xl bg-brand-50 px-4 py-3 text-sm font-semibold text-brand-700">
          {summary.extendsCurrent
            ? `Se suma al final de tu membresía actual. Nuevo vencimiento: ${formatDate(summary.endDate)}.`
            : `Empieza hoy y vence el ${formatDate(summary.endDate)}.`}
        </p>
      </section>

      <PaymentMethodPicker value={method} onChange={setMethod} error={methodError} disabled={isSubmitting} />

      <p className="text-sm text-slate-500">
        Es un pago de prueba: no se hace ningún cobro real y nunca te pediremos datos de tu tarjeta aquí.
      </p>

      {formError && (
        <p role="alert" className="rounded-2xl bg-red-50 p-3 text-center text-sm font-semibold text-red-700">
          {formError}
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-full bg-brand-600 px-6 py-4 font-bold text-white transition active:scale-95 disabled:bg-slate-100 disabled:text-slate-500"
      >
        {isSubmitting ? 'Procesando pago…' : `Pagar ${formatMoney(plan.priceCents)}`}
      </button>
    </form>
  )
}

function Checkout() {
  const { planId } = useParams()
  const { user } = useAuth()
  const [receipt, setReceipt] = useState(null)

  // planId viene de la URL: NO es confiable. El servicio lo valida y responde NOT_FOUND si no existe.
  const fetchSummary = useCallback(() => getCheckoutSummary(user.id, planId), [user.id, planId])
  const { data: summary, error, errorCode, isLoading, reload } = useAsync(fetchSummary)

  if (receipt) {
    return (
      <div className="pt-6 text-center">
        <CircleCheck size={64} className="mx-auto text-emerald-600" aria-hidden="true" />
        <h1 className="mt-4 text-2xl font-extrabold">¡Pago realizado!</h1>
        <p role="status" className="mt-2 text-slate-500">
          Tu {receipt.membership.plan} está activo hasta el {formatDate(receipt.membership.endDate)}. Pagaste{' '}
          {formatMoney(receipt.payment.amountCents)}.
        </p>
        <div className="mt-8 space-y-3">
          <Link
            to="/clases"
            className="block rounded-full bg-brand-600 px-6 py-4 font-bold text-white transition active:scale-95"
          >
            Reservar una clase
          </Link>
          <Link
            to="/perfil/membresia"
            className="block rounded-full bg-brand-50 px-6 py-4 font-bold text-brand-700 transition active:scale-95"
          >
            Ver mi membresía
          </Link>
        </div>
      </div>
    )
  }

  return (
    <>
      <PageHeader title="Confirmar plan" backTo="/perfil/membresia" backLabel="Membresía y planes" />

      <div className="mt-5">
        {isLoading && (
          <div className="space-y-3">
            <Skeleton className="h-40 rounded-3xl" />
            <Skeleton className="h-32 rounded-3xl" />
          </div>
        )}

        {!isLoading && error && (
          <>
            <ErrorState message={error} onRetry={errorCode === 'NOT_FOUND' ? undefined : reload} />
            {errorCode === 'NOT_FOUND' && (
              <Link to="/perfil/membresia" className="mt-4 block text-center font-bold text-brand-700">
                Ver los planes disponibles
              </Link>
            )}
          </>
        )}

        {!isLoading && !error && summary && <CheckoutForm summary={summary} userId={user.id} onPaid={setReceipt} />}
      </div>
    </>
  )
}

export default Checkout