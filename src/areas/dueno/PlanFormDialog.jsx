import { useState } from 'react'
import Dialog from '../../components/Dialog'
import FormField from '../../components/FormField'
import SubmitButton from '../../components/SubmitButton'
import { validatePlan } from '../../lib/validators'
import { createPlan } from '../../services/owner'

// Nombres de campo de la API -> nombres del formulario
const FIELD_NAMES = { nombre: 'name', duracion_dias: 'days', precio: 'price' }

function PlanFormDialog({ onClose, onDone }) {
  const [values, setValues] = useState({ name: '', days: '30', price: '' })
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
    const newErrors = validatePlan(values)
    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) return

    setIsLoading(true)
    try {
      const plan = await createPlan(values)
      onDone(`Plan "${plan.name}" creado. Ya se puede vender desde Recepción.`)
    } catch (error) {
      if (error.code === 'CONFLICT') {
        setErrors({ name: 'Ya existe un plan con ese nombre' })
      } else if (error.code === 'INVALID_DATA' && Object.keys(error.fields).length > 0) {
        const fieldErrors = {}
        for (const [apiField, message] of Object.entries(error.fields)) fieldErrors[FIELD_NAMES[apiField] ?? apiField] = message
        setErrors(fieldErrors)
      } else {
        setServerError(error.message)
      }
      setIsLoading(false)
    }
  }

  return (
    <Dialog title="Nuevo plan" onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {serverError && (
          <div role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {serverError}
          </div>
        )}
        <FormField label="Nombre del plan" name="name" value={values.name} onChange={handleChange} error={errors.name} autoComplete="off" placeholder="Ej. Semestral" />
        <FormField label="Duración (días)" name="days" value={values.days} onChange={handleChange} error={errors.days} inputMode="numeric" autoComplete="off" />
        <FormField label="Precio (S/)" name="price" value={values.price} onChange={handleChange} error={errors.price} inputMode="decimal" autoComplete="off" />
        <SubmitButton isLoading={isLoading} text="Creando...">
          Crear plan
        </SubmitButton>
      </form>
    </Dialog>
  )
}

export default PlanFormDialog
