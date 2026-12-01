import { useState } from 'react'
import { LIMITS, parseDecimal, validateMeasurement } from '../lib/measurements'
import { MeasurementError, saveMeasurement } from '../services/progress'
import MeasureField from './MeasureField'

// Los cuatro campos del formulario: nombre en el estado → nombre en el servicio
const FIELDS = [
  { name: 'weight', key: 'weightKg', label: 'Peso', optional: false },
  { name: 'height', key: 'heightCm', label: 'Altura', optional: false },
  { name: 'bodyFat', key: 'bodyFatPercent', label: 'Grasa corporal', optional: true },
  { name: 'waist', key: 'waistCm', label: 'Cintura', optional: true },
]

function MeasurementForm({ userId, defaultHeight, loggedToday, onSaved }) {
  const [values, setValues] = useState({
    weight: '',
    height: defaultHeight ? String(defaultHeight) : '',
    bodyFat: '',
    waist: '',
  })
  const [touched, setTouched] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [serverErrors, setServerErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSaved, setIsSaved] = useState(false)

  // Datos derivados: se calculan en cada render con lo que hay escrito
  const errors = validateMeasurement({
    weightKg: parseDecimal(values.weight),
    heightCm: parseDecimal(values.height),
    bodyFatPercent: parseDecimal(values.bodyFat),
    waistCm: parseDecimal(values.waist),
  })

  function handleChange(field, text) {
    setValues((current) => ({ ...current, [field.name]: text }))
    setServerErrors((current) => ({ ...current, [field.key]: undefined }))
    setIsSaved(false)
  }

  function handleBlur(field) {
    setTouched((current) => ({ ...current, [field.name]: true }))
  }

  // El error de un campo se muestra si ya lo tocaste (o ya intentaste enviar); el del servidor, siempre
  function getError(field) {
    const showLocal = touched[field.name] || submitted
    return (showLocal ? errors[field.key] : undefined) ?? serverErrors[field.key]
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitted(true)
    setFormError('')

    if (Object.keys(errors).length > 0) return

    setIsSubmitting(true)

    try {
      await saveMeasurement(userId, {
        weightKg: parseDecimal(values.weight),
        heightCm: parseDecimal(values.height),
        bodyFatPercent: parseDecimal(values.bodyFat),
        waistCm: parseDecimal(values.waist),
      })
      setIsSaved(true)
      setValues((current) => ({ ...current, weight: '', bodyFat: '', waist: '' }))
      setTouched({})
      setSubmitted(false)
    } catch (err) {
      if (err instanceof MeasurementError && err.code === 'INVALID_DATA') {
        setServerErrors(err.fields)
      } else {
        setFormError(err.message)
      }
    } finally {
      onSaved()
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="rounded-3xl bg-white p-5 ring-1 ring-brand-100">
      <h2 className="text-lg font-extrabold">Registrar medidas</h2>
      <p className="mt-1 text-sm text-slate-500">Una vez al día. Solo el peso y la altura son obligatorios.</p>

      <fieldset disabled={isSubmitting || loggedToday} className="mt-4 space-y-4">
        {FIELDS.map((field) => (
          <MeasureField
            key={field.name}
            label={field.label}
            unit={LIMITS[field.key].unit}
            optional={field.optional}
            value={values[field.name]}
            onChange={(event) => handleChange(field, event.target.value)}
            onBlur={() => handleBlur(field)}
            error={getError(field)}
          />
        ))}

        <button
          type="submit"
          className="w-full rounded-full bg-brand-600 px-6 py-4 font-bold text-white transition active:scale-95 disabled:bg-slate-100 disabled:text-slate-500"
        >
          {isSubmitting ? 'Guardando…' : loggedToday ? 'Medidas de hoy registradas ✓' : 'Guardar medidas'}
        </button>
      </fieldset>

      {formError && (
        <p role="alert" className="mt-4 rounded-2xl bg-red-50 p-3 text-center text-sm font-semibold text-red-700">
          {formError}
        </p>
      )}
      {isSaved && loggedToday && (
        <p role="status" className="mt-4 rounded-2xl bg-emerald-50 p-3 text-center text-sm font-semibold text-emerald-700">
          ¡Medidas guardadas!
        </p>
      )}
    </form>
  )
}

export default MeasurementForm