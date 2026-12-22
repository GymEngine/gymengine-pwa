import { CircleCheck } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import ErrorState from '../../components/ErrorState'
import FormField from '../../components/FormField'
import SelectField from '../../components/SelectField'
import SubmitButton from '../../components/SubmitButton'
import { formatDate } from '../../lib/dates'
import { validateNewMember } from '../../lib/validators'
import { createMember, listPlans } from '../../services/reception'
import { DOCUMENT_TYPE_OPTIONS, PAYMENT_METHOD_OPTIONS, paymentMethodLabel } from './constants'
import { formatMoney } from './format'

const initialValues = {
  documentType: 'DNI',
  documentNumber: '',
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  planId: '', // '' = todavía sin plan
  amount: '',
  method: 'YAPE',
}

// La API nombra los campos en español; el formulario, en inglés
const API_FIELD_TO_FORM_FIELD = {
  tipo_documento: 'documentType',
  numero_documento: 'documentNumber',
  nombres: 'firstName',
  apellidos: 'lastName',
  email: 'email',
  telefono: 'phone',
  plan_membresia_id: 'planId',
  monto_pagado: 'amount',
  metodo_pago: 'method',
}

function NuevoSocio() {
  const [plans, setPlans] = useState([])
  const [plansError, setPlansError] = useState('')
  const [plansReady, setPlansReady] = useState(false)
  const [retryKey, setRetryKey] = useState(0)

  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [created, setCreated] = useState(null)

  // Planes disponibles para vender
  useEffect(() => {
    let ignore = false

    listPlans()
      .then((list) => {
        if (ignore) return
        setPlans(list)
        setPlansError('')
        setPlansReady(true)
      })
      .catch((error) => {
        if (!ignore) setPlansError(error.message)
      })

    return () => {
      ignore = true
    }
  }, [retryKey])

  const selectedPlan = plans.find((plan) => String(plan.id) === values.planId) ?? null

  function handleChange(event) {
    const { name, value } = event.target
    const next = { ...values, [name]: value }

    // Al elegir un plan, el monto se rellena con su precio (se puede cambiar: descuentos, promos)
    if (name === 'planId') {
      const plan = plans.find((candidate) => String(candidate.id) === value)
      next.amount = plan ? plan.price.toFixed(2) : ''
    }

    setValues(next)
    setErrors({ ...errors, [name]: undefined })
    setServerError('')
  }

  function handleBlur(event) {
    const { name } = event.target
    setErrors({ ...errors, [name]: validateNewMember(values)[name] })
  }

  async function handleSubmit(event) {
    event.preventDefault()

    const newErrors = validateNewMember(values)
    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) return

    setIsLoading(true)
    try {
      const member = await createMember({ ...values, plan: selectedPlan })
      setCreated(member)
    } catch (error) {
      if (error.code === 'CONFLICT') {
        setErrors({ documentNumber: 'Ya existe un socio con ese documento.' })
      } else if (error.code === 'INVALID_DATA' && Object.keys(error.fields).length > 0) {
        const fieldErrors = {}
        for (const [apiField, message] of Object.entries(error.fields)) {
          fieldErrors[API_FIELD_TO_FORM_FIELD[apiField] ?? apiField] = message
        }
        setErrors(fieldErrors)
        setServerError(error.message)
      } else {
        setServerError(error.message)
      }
      setIsLoading(false)
    }
  }

  function handleRegisterAnother() {
    setValues(initialValues)
    setErrors({})
    setServerError('')
    setIsLoading(false)
    setCreated(null)
  }

  // ---------- Pantalla de éxito ----------
  if (created) {
    return (
      <div className="mx-auto max-w-xl">
        <div className="rounded-3xl bg-white p-6 text-center ring-1 ring-brand-100">
          <CircleCheck size={44} className="mx-auto text-emerald-600" aria-hidden="true" />
          <h1 className="mt-3 text-2xl font-extrabold">Socio registrado</h1>
          <p className="mt-1 font-semibold">{created.fullName}</p>
          <p className="text-sm text-slate-500">
            {created.documentType} {created.documentNumber}
          </p>

          {created.membership ? (
            <p className="mt-4 rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
              Membresía hasta el <strong>{formatDate(created.membership.endsAt)}</strong> · Pagó{' '}
              {formatMoney(created.membership.amount)} con {paymentMethodLabel(created.membership.method)}
            </p>
          ) : (
            <p className="mt-4 rounded-2xl bg-slate-100 px-4 py-3 text-sm text-slate-700">
              Todavía no tiene membresía. Se la puedes registrar cuando pague.
            </p>
          )}

          <p className="mt-4 text-sm text-slate-600">
            Para entrar a la app, el socio debe tocar <strong>"Activar mi cuenta"</strong> y usar su{' '}
            {created.documentType === 'DNI' ? 'DNI' : 'documento'} para crear su contraseña.
          </p>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={handleRegisterAnother}
              className="min-h-12 rounded-full bg-brand-600 px-6 font-bold text-white transition active:scale-95"
            >
              Registrar otro
            </button>
            <Link
              to="/recepcion/socios"
              className="flex min-h-12 items-center justify-center rounded-full bg-white px-6 font-bold text-brand-700 ring-1 ring-brand-100 transition active:scale-95"
            >
              Ver socios
            </Link>
          </div>
        </div>
      </div>
    )
  }

  // ---------- Formulario ----------
  if (plansError) {
    return (
      <div className="mx-auto max-w-xl">
        <ErrorState message={plansError} onRetry={() => setRetryKey((current) => current + 1)} />
      </div>
    )
  }

  const planOptions = [
    { value: '', label: 'Sin plan por ahora' },
    ...plans.map((plan) => ({ value: String(plan.id), label: `${plan.name} · ${plan.days} días · ${formatMoney(plan.price)}` })),
  ]

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="text-2xl font-extrabold">Registrar socio</h1>
      <p className="mt-1 text-slate-500">Después podrá activar su cuenta desde la app.</p>

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
        {serverError && (
          <div role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {serverError}
          </div>
        )}

        <fieldset className="space-y-5 rounded-3xl bg-white p-5 ring-1 ring-brand-100">
          <legend className="px-1 text-sm font-bold text-brand-700">Datos del socio</legend>

          <SelectField
            label="Tipo de documento"
            name="documentType"
            value={values.documentType}
            onChange={handleChange}
            options={DOCUMENT_TYPE_OPTIONS}
          />
          <FormField
            label="Número de documento"
            name="documentNumber"
            value={values.documentNumber}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errors.documentNumber}
            placeholder="Ej. 70123456"
            inputMode="numeric"
            autoComplete="off"
          />
          <FormField
            label="Nombres"
            name="firstName"
            value={values.firstName}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errors.firstName}
            autoComplete="off"
          />
          <FormField
            label="Apellidos"
            name="lastName"
            value={values.lastName}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errors.lastName}
            autoComplete="off"
          />
          <FormField
            label="Correo (opcional)"
            name="email"
            type="email"
            value={values.email}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errors.email}
            placeholder="socio@correo.com"
            inputMode="email"
            autoComplete="off"
          />
          <FormField
            label="Teléfono (opcional)"
            name="phone"
            type="tel"
            value={values.phone}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errors.phone}
            placeholder="987654321"
            inputMode="tel"
            autoComplete="off"
          />
        </fieldset>

        <fieldset className="space-y-5 rounded-3xl bg-white p-5 ring-1 ring-brand-100">
          <legend className="px-1 text-sm font-bold text-brand-700">Primera membresía</legend>

          <SelectField
            label="Plan"
            name="planId"
            value={values.planId}
            onChange={handleChange}
            options={planOptions}
            disabled={!plansReady}
          />

          {selectedPlan && (
            <>
              <FormField
                label="Monto pagado (S/)"
                name="amount"
                value={values.amount}
                onChange={handleChange}
                onBlur={handleBlur}
                error={errors.amount}
                inputMode="decimal"
                autoComplete="off"
              />
              <SelectField
                label="Método de pago"
                name="method"
                value={values.method}
                onChange={handleChange}
                options={PAYMENT_METHOD_OPTIONS}
              />
            </>
          )}
        </fieldset>

        <SubmitButton isLoading={isLoading} text="Registrando...">
          Registrar socio
        </SubmitButton>
      </form>
    </div>
  )
}

export default NuevoSocio
