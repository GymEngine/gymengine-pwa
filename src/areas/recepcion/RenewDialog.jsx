import { useState } from 'react'
import Dialog from '../../components/Dialog'
import ErrorState from '../../components/ErrorState'
import FormField from '../../components/FormField'
import SelectField from '../../components/SelectField'
import SubmitButton from '../../components/SubmitButton'
import { formatDate, todayISO } from '../../lib/dates'
import { validateRenewal } from '../../lib/validators'
import { registerMembership } from '../../services/reception'
import { PAYMENT_METHOD_OPTIONS } from './constants'
import { formatMoney } from './format'
import { usePlans } from './usePlans'

const FIELD_NAMES = { plan_membresia_id: 'planId', monto_pagado: 'amount', fecha_inicio: 'startsAt', metodo_pago: 'method' }

// Si todavía está vigente, la nueva membresía empieza cuando vence la actual (no se pierden días);
// si ya venció o nunca tuvo, empieza hoy. Recepción puede cambiar la fecha.
function suggestedStart(member) {
  return member.isActive && member.expiresAt && member.expiresAt > todayISO() ? member.expiresAt : todayISO()
}

function RenewDialog({ member, onClose, onDone }) {
  const { plans, error: plansError, isReady, retry } = usePlans()
  const [values, setValues] = useState({ planId: '', amount: '', method: 'YAPE', startsAt: suggestedStart(member) })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  function handleChange(event) {
    const { name, value } = event.target
    const next = { ...values, [name]: value }
    if (name === 'planId') {
      const plan = plans.find((candidate) => String(candidate.id) === value)
      next.amount = plan ? plan.price.toFixed(2) : ''
    }
    setValues(next)
    // Al elegir un plan cambia también el monto: se limpian los dos errores
    setErrors({ ...errors, [name]: undefined, ...(name === 'planId' ? { amount: undefined } : {}) })
    setServerError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const newErrors = validateRenewal(values)
    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) return

    const plan = plans.find((candidate) => String(candidate.id) === values.planId)
    setIsLoading(true)
    try {
      const membership = await registerMembership({
        memberId: member.id,
        plan,
        amount: values.amount,
        method: values.method,
        startsAt: values.startsAt,
      })
      onDone(`Membresía registrada para ${member.fullName}: ${plan.name}, hasta el ${formatDate(membership.endsAt)}.`)
    } catch (error) {
      if (error.code === 'INVALID_DATA' && Object.keys(error.fields).length > 0) {
        const fieldErrors = {}
        for (const [apiField, message] of Object.entries(error.fields)) fieldErrors[FIELD_NAMES[apiField] ?? apiField] = message
        setErrors(fieldErrors)
      }
      setServerError(error.message)
      setIsLoading(false)
    }
  }

  const planOptions = [
    { value: '', label: 'Elige un plan' },
    ...plans.map((plan) => ({ value: String(plan.id), label: `${plan.name} · ${plan.days} días · ${formatMoney(plan.price)}` })),
  ]

  return (
    <Dialog title="Renovar membresía" onClose={onClose}>
      <p className="-mt-2 mb-4 text-sm text-slate-500">{member.fullName}</p>

      {plansError ? (
        <ErrorState message={plansError} onRetry={retry} />
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {serverError && (
            <div role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
              {serverError}
            </div>
          )}
          <SelectField label="Plan" name="planId" value={values.planId} onChange={handleChange} error={errors.planId} options={planOptions} disabled={!isReady} />
          <FormField label="Monto pagado (S/)" name="amount" value={values.amount} onChange={handleChange} error={errors.amount} inputMode="decimal" autoComplete="off" />
          <SelectField label="Método de pago" name="method" value={values.method} onChange={handleChange} options={PAYMENT_METHOD_OPTIONS} />
          <FormField label="Empieza el" name="startsAt" type="date" value={values.startsAt} onChange={handleChange} error={errors.startsAt} />
          <SubmitButton isLoading={isLoading} text="Registrando...">
            Registrar membresía
          </SubmitButton>
        </form>
      )}
    </Dialog>
  )
}

export default RenewDialog
