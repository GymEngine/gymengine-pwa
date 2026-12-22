import { useState } from 'react'
import Dialog from '../../components/Dialog'
import FormField from '../../components/FormField'
import SubmitButton from '../../components/SubmitButton'
import { formatDate, todayISO } from '../../lib/dates'
import { validateFreeze } from '../../lib/validators'
import { freezeMembership } from '../../services/reception'

function FreezeDialog({ member, onClose, onDone }) {
  const [values, setValues] = useState({ days: '', startsAt: todayISO() })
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
    const newErrors = validateFreeze(values)
    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) return

    setIsLoading(true)
    try {
      const freeze = await freezeMembership({ membershipId: member.membershipId, days: values.days, startsAt: values.startsAt })
      onDone(`Membresía de ${member.fullName} congelada ${freeze.days} días (hasta el ${formatDate(freeze.endsAt)}).`)
    } catch (error) {
      if (error.code === 'CONFLICT') {
        setServerError('No se pudo congelar: la membresía no está activa, ya tiene un congelamiento en esas fechas o se superó el límite de días del año.')
      } else if (error.code === 'INVALID_DATA' && error.fields.dias) {
        setErrors({ days: error.fields.dias })
      } else {
        setServerError(error.message)
      }
      setIsLoading(false)
    }
  }

  return (
    <Dialog title="Congelar membresía" onClose={onClose}>
      <p className="-mt-2 mb-4 text-sm text-slate-500">{member.fullName}</p>
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {serverError && (
          <div role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {serverError}
          </div>
        )}
        <FormField label="Días a congelar (1 a 90)" name="days" value={values.days} onChange={handleChange} error={errors.days} inputMode="numeric" autoComplete="off" />
        <FormField label="Desde el" name="startsAt" type="date" value={values.startsAt} onChange={handleChange} error={errors.startsAt} />
        <SubmitButton isLoading={isLoading} text="Congelando...">
          Congelar membresía
        </SubmitButton>
      </form>
    </Dialog>
  )
}

export default FreezeDialog
