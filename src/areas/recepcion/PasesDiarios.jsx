import { CircleCheck, LoaderCircle, Ticket } from 'lucide-react'
import { useEffect, useState } from 'react'
import ErrorState from '../../components/ErrorState'
import FormField from '../../components/FormField'
import SelectField from '../../components/SelectField'
import SubmitButton from '../../components/SubmitButton'
import { todayISO } from '../../lib/dates'
import { validateDayPass } from '../../lib/validators'
import { createDayPass, listDayPasses } from '../../services/reception'
import { PAYMENT_METHOD_OPTIONS, paymentMethodLabel } from './constants'
import { formatMoney } from './format'

const DEFAULT_PRICE = '15.00' // precio sugerido del pase; Recepción puede cambiarlo
const FIELD_NAMES = { nombre_visitante: 'visitorName', monto_pagado: 'amount', metodo_pago: 'method' }
const initialValues = { visitorName: '', amount: DEFAULT_PRICE, method: 'EFECTIVO' }

function PasesDiarios() {
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [lastPass, setLastPass] = useState(null)

  const [retryKey, setRetryKey] = useState(0)
  const [result, setResult] = useState({ key: null, passes: [], error: '' })
  const isLoading = result.key !== retryKey

  useEffect(() => {
    let ignore = false

    listDayPasses()
      .then((passes) => {
        if (!ignore) setResult({ key: retryKey, passes, error: '' })
      })
      .catch((error) => {
        if (!ignore) setResult({ key: retryKey, passes: [], error: error.message })
      })

    return () => {
      ignore = true
    }
  }, [retryKey])

  // La API devuelve los últimos pases de cualquier día: aquí solo mostramos los de hoy
  const today = todayISO()
  const todayPasses = result.passes.filter((pass) => pass.date === today)
  const todayTotal = todayPasses.reduce((total, pass) => total + pass.amount, 0)

  function handleChange(event) {
    const { name, value } = event.target
    setValues({ ...values, [name]: value })
    setErrors({ ...errors, [name]: undefined })
    setServerError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const newErrors = validateDayPass(values)
    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) return

    setIsSaving(true)
    try {
      const pass = await createDayPass(values)
      setLastPass(pass)
      setValues(initialValues)
      setRetryKey((current) => current + 1)
    } catch (error) {
      if (error.code === 'INVALID_DATA' && Object.keys(error.fields).length > 0) {
        const fieldErrors = {}
        for (const [apiField, message] of Object.entries(error.fields)) fieldErrors[FIELD_NAMES[apiField] ?? apiField] = message
        setErrors(fieldErrors)
      }
      setServerError(error.message)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="text-2xl font-extrabold">Pases diarios</h1>
      <p className="mt-1 text-slate-500">Visitantes que pagan por un solo día.</p>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section aria-labelledby="new-pass">
          <h2 id="new-pass" className="sr-only">
            Registrar pase
          </h2>

          {lastPass && (
            <div role="status" className="mb-4 flex items-start gap-3 rounded-2xl bg-emerald-50 p-4 text-emerald-900 ring-1 ring-emerald-200">
              <CircleCheck size={22} className="mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-bold">Pase registrado</p>
                <p className="text-sm">
                  {lastPass.visitorName} · código <strong className="font-mono">{lastPass.code}</strong>
                </p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4 rounded-3xl bg-white p-5 ring-1 ring-brand-100">
            {serverError && (
              <div role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                {serverError}
              </div>
            )}
            <FormField label="Nombre del visitante" name="visitorName" value={values.visitorName} onChange={handleChange} error={errors.visitorName} autoComplete="off" />
            <FormField label="Monto pagado (S/)" name="amount" value={values.amount} onChange={handleChange} error={errors.amount} inputMode="decimal" autoComplete="off" />
            <SelectField label="Método de pago" name="method" value={values.method} onChange={handleChange} options={PAYMENT_METHOD_OPTIONS} />
            <SubmitButton isLoading={isSaving} text="Registrando...">
              Registrar pase
            </SubmitButton>
          </form>
        </section>

        <section aria-labelledby="today-passes" aria-live="polite">
          <div className="flex items-baseline justify-between gap-3">
            <h2 id="today-passes" className="text-lg font-extrabold">
              Hoy
            </h2>
            {todayPasses.length > 0 && (
              <p className="text-sm text-slate-500">
                {todayPasses.length} {todayPasses.length === 1 ? 'pase' : 'pases'} · <strong>{formatMoney(todayTotal)}</strong>
              </p>
            )}
          </div>

          <div className="mt-3">
            {result.error && !isLoading && <ErrorState message={result.error} onRetry={() => setRetryKey((current) => current + 1)} />}

            {isLoading && result.passes.length === 0 && (
              <p role="status" className="flex items-center justify-center gap-2 py-8 text-slate-500">
                <LoaderCircle size={20} className="animate-spin" aria-hidden="true" />
                Cargando…
              </p>
            )}

            {!result.error && !isLoading && todayPasses.length === 0 && (
              <div className="rounded-3xl bg-white p-6 text-center ring-1 ring-brand-100">
                <Ticket size={28} className="mx-auto text-slate-400" aria-hidden="true" />
                <p className="mt-2 font-bold">Aún no hay pases hoy</p>
              </div>
            )}

            {todayPasses.length > 0 && (
              <ul className={`space-y-2 transition ${isLoading ? 'opacity-50' : ''}`}>
                {todayPasses.map((pass) => (
                  <li key={pass.id} className="flex items-center justify-between gap-3 rounded-2xl bg-white p-4 ring-1 ring-brand-100">
                    <div className="min-w-0">
                      <p className="truncate font-bold">{pass.visitorName}</p>
                      <p className="text-xs text-slate-500">
                        <span className="font-mono">{pass.code}</span> · {paymentMethodLabel(pass.method)}
                      </p>
                    </div>
                    <p className="shrink-0 font-bold">{formatMoney(pass.amount)}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}

export default PasesDiarios
