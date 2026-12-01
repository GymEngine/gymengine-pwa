import { useState } from 'react'
import { parseDecimal, validateWeightGoal } from '../lib/measurements'
import { MeasurementError, saveWeightGoal } from '../services/progress'
import BottomSheet from './BottomSheet'
import MeasureField from './MeasureField'
import { LIMITS } from '../lib/measurements'

function WeightGoalForm({ userId, currentGoal, onClose, onSaved }) {
  const [text, setText] = useState(currentGoal !== null ? String(currentGoal) : '')
  const [touched, setTouched] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [serverError, setServerError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const localError = validateWeightGoal(parseDecimal(text))
  const fieldError = (touched || submitted ? localError : '') || serverError

  function handleChange(event) {
    setText(event.target.value)
    setServerError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitted(true)
    setServerError('')

    if (localError) return

    setIsSubmitting(true)
    try {
      await saveWeightGoal(userId, parseDecimal(text))
      onClose()
    } catch (err) {
      setServerError(err instanceof MeasurementError ? err.message : 'No pudimos guardar tu meta. Inténtalo de nuevo.',)
    } finally {
      onSaved()
      setIsSubmitting(false)
    }
  }

  async function handleRemove() {
    setServerError('')
    setIsSubmitting(true)
    try {
      await saveWeightGoal(userId, null)
      onClose()
    } catch (err) {
      setServerError(err instanceof MeasurementError ? err.message : 'No pudimos quitar tu meta. Inténtalo de nuevo.',)
    } finally {
      onSaved()
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-4">
      <fieldset disabled={isSubmitting} className="space-y-4">
        <MeasureField
          label="Meta de peso"
          unit="kg"
          placeholder="Ej. 75"
          value={text}
          onChange={handleChange}
          onBlur={() => setTouched(true)}
          error={fieldError}
        />

        <div className="space-y-3 pt-2">
          <button
            type="submit"
            className="w-full rounded-full bg-brand-600 px-6 py-4 font-bold text-white transition active:scale-95 disabled:opacity-60"
          >
            {isSubmitting ? 'Guardando…' : 'Guardar meta'}
          </button>

          {currentGoal !== null && (
            <button
              type="button"
              onClick={handleRemove}
              className="w-full rounded-full bg-red-50 px-6 py-4 font-bold text-red-600 transition active:scale-95 disabled:opacity-60"
            >
              Quitar meta
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-full bg-brand-50 px-6 py-4 font-bold text-brand-700 transition active:scale-95 disabled:opacity-60"
          >
            Cancelar
          </button>
        </div>
      </fieldset>
    </form>
  )
}

function WeightGoalSheet({ open, onClose, userId, currentGoal, onSaved }) {
  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={currentGoal !== null ? 'Editar meta de peso' : 'Definir meta de peso'}
    >
      <p className="mt-2 text-sm text-slate-500">
        Elige un objetivo entre {LIMITS.weightKg.min} y {LIMITS.weightKg.max} kg. Se mostrará como línea punteada en tu gráfico de peso.
      </p>
      {open && (
        <WeightGoalForm
          userId={userId}
          currentGoal={currentGoal}
          onClose={onClose}
          onSaved={onSaved}
        />
      )}
    </BottomSheet>
  )
}

export default WeightGoalSheet
