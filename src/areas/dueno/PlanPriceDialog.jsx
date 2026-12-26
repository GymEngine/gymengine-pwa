import { useState } from 'react'
import Dialog from '../../components/Dialog'
import FormField from '../../components/FormField'
import SubmitButton from '../../components/SubmitButton'
import { formatMoney } from '../../lib/money'
import { validatePlanPrice } from '../../lib/validators'
import { updatePlan } from '../../services/owner'

function PlanPriceDialog({ plan, onClose, onDone }) {
  const [values, setValues] = useState({ price: plan.price.toFixed(2) })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  function handleChange(event) {
    setValues({ price: event.target.value })
    setErrors({})
    setServerError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const newErrors = validatePlanPrice(values)
    // Mandar el mismo precio no cambiaría nada: se avisa en vez de hacer una petición inútil
    if (!newErrors.price && Number(values.price.replace(',', '.')) === plan.price) newErrors.price = 'Es el mismo precio actual'
    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) return

    setIsLoading(true)
    try {
      const updated = await updatePlan({ id: plan.id, price: values.price })
      onDone(`Precio de "${updated.name}" actualizado a ${formatMoney(updated.price)}.`)
    } catch (error) {
      if (error.code === 'INVALID_DATA' && error.fields.precio) setErrors({ price: error.fields.precio })
      else setServerError(error.code === 'NOT_FOUND' ? 'Ese plan ya no existe.' : error.message)
      setIsLoading(false)
    }
  }

  return (
    <Dialog title="Editar precio" onClose={onClose}>
      <p className="-mt-2 mb-4 text-sm text-slate-500">
        {plan.name} · precio actual {formatMoney(plan.price)}
      </p>
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {serverError && (
          <div role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {serverError}
          </div>
        )}
        <FormField label="Precio nuevo (S/)" name="price" value={values.price} onChange={handleChange} error={errors.price} inputMode="decimal" autoComplete="off" />
        <p className="text-sm text-slate-500">Los socios que ya pagaron no cambian. El precio nuevo se usa en las próximas ventas.</p>
        <SubmitButton isLoading={isLoading} text="Guardando...">
          Guardar precio
        </SubmitButton>
      </form>
    </Dialog>
  )
}

export default PlanPriceDialog
