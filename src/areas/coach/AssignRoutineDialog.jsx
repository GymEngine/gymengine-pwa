import { useEffect, useState } from 'react'
import Dialog from '../../components/Dialog'
import ErrorState from '../../components/ErrorState'
import FormField from '../../components/FormField'
import SelectField from '../../components/SelectField'
import SubmitButton from '../../components/SubmitButton'
import { todayISO } from '../../lib/dates'
import { validateAssignment } from '../../lib/validators'
import { listCoachMembers } from '../../services/coach'
import { assignRoutine, listRoutines } from '../../services/training'

// Un mismo diálogo para las dos direcciones:
//  - desde una plantilla (template fijo): se elige el socio
//  - desde la ficha de un socio (member fijo): se elige la plantilla
function AssignRoutineDialog({ template, member, onClose, onDone }) {
  const hasTemplate = Boolean(template)
  const [options, setOptions] = useState({ items: [], isReady: false, error: '' })
  const [retryKey, setRetryKey] = useState(0)
  const [values, setValues] = useState({ choiceId: '', startsAt: todayISO() })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    let ignore = false
    // Lo que NO está fijo es lo que hay que elegir: la plantilla o el socio
    const load = hasTemplate ? listCoachMembers() : listRoutines({ onlyTemplates: true })

    load
      .then((items) => {
        if (!ignore) setOptions({ items, isReady: true, error: '' })
      })
      .catch((error) => {
        if (!ignore) setOptions({ items: [], isReady: false, error: error.message })
      })

    return () => {
      ignore = true
    }
  }, [hasTemplate, retryKey])

  function handleChange(event) {
    const { name, value } = event.target
    setValues({ ...values, [name]: value })
    setErrors({ ...errors, [name]: undefined })
    setServerError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const newErrors = validateAssignment(values)
    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) return

    const chosen = options.items.find((item) => String(item.id) === values.choiceId)
    const templateId = template ? template.id : chosen.id
    const memberId = member ? member.id : chosen.id
    const memberName = member ? member.fullName : chosen.fullName
    const routineName = template ? template.name : chosen.name

    setIsLoading(true)
    try {
      await assignRoutine({ templateId, memberId, startsAt: values.startsAt })
      onDone(`Rutina "${routineName}" asignada a ${memberName}.`)
    } catch (error) {
      setServerError(error.code === 'NOT_FOUND' ? 'La plantilla ya no existe. Cierra y vuelve a intentarlo.' : error.message)
      setIsLoading(false)
    }
  }

  const choiceLabel = template ? 'Socio' : 'Plantilla'
  const choicePlaceholder = template ? 'Elige un socio' : 'Elige una plantilla'
  const choiceOptions = [
    { value: '', label: choicePlaceholder },
    ...options.items.map((item) => ({ value: String(item.id), label: template ? item.fullName : item.name })),
  ]

  return (
    <Dialog title="Asignar rutina" onClose={onClose}>
      <p className="-mt-2 mb-4 text-sm text-slate-500">
        {template ? `Plantilla: ${template.name}` : `Socio: ${member.fullName}`}
      </p>

      {options.error && <ErrorState message={options.error} onRetry={() => setRetryKey((current) => current + 1)} />}

      {!options.error && (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {serverError && (
            <div role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
              {serverError}
            </div>
          )}
          <SelectField
            label={choiceLabel}
            name="choiceId"
            value={values.choiceId}
            onChange={handleChange}
            error={errors.choiceId}
            disabled={!options.isReady}
            options={choiceOptions}
          />
          {options.isReady && options.items.length === 0 && (
            <p className="text-sm text-slate-500">{template ? 'No tienes socios asignados todavía.' : 'Aún no hay plantillas. Crea una primero.'}</p>
          )}
          <FormField label="Empieza el" name="startsAt" type="date" value={values.startsAt} onChange={handleChange} error={errors.startsAt} />
          <p className="text-sm text-slate-500">Se crea una copia de la plantilla a nombre del socio; la plantilla no cambia.</p>
          <SubmitButton isLoading={isLoading} text="Asignando...">
            Asignar rutina
          </SubmitButton>
        </form>
      )}
    </Dialog>
  )
}

export default AssignRoutineDialog
