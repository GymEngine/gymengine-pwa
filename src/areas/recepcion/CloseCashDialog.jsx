import { useState } from 'react'
import Dialog from '../../components/Dialog'
import FormField from '../../components/FormField'
import SubmitButton from '../../components/SubmitButton'
import { toCents } from '../../lib/money'
import { validateCashClosing } from '../../lib/validators'
import { closeCash } from '../../services/reception'
import { describeDifference, formatMoney } from './format'

const FIELD_NAMES = { efectivo_contado: 'countedCash', observacion: 'note' }

function CloseCashDialog({ summary, onClose, onDone }) {
  const [values, setValues] = useState({ countedCash: '', note: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  function handleChange(event) {
    const { name, value } = event.target
    setValues({ ...values, [name]: value })
    setErrors({ ...errors, [name]: undefined })
    setServerError('')
  }

  // Vista previa de la diferencia mientras Recepción escribe (no se envía nada: solo se calcula)
  const countedCents = toCents(values.countedCash)
  const hasValidCount = !Number.isNaN(countedCents) && countedCents >= 0
  const preview = hasValidCount ? describeDifference((countedCents - toCents(summary.expectedCash)) / 100) : null

  async function handleSubmit(event) {
    event.preventDefault()
    const newErrors = validateCashClosing(values)
    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) return

    setIsLoading(true)
    try {
      const closing = await closeCash(values)
      onDone(`Caja cerrada. ${describeDifference(closing.difference).label}.`)
    } catch (error) {
      if (error.code === 'CONFLICT') {
        onDone('La caja de hoy ya estaba cerrada.')
        return
      }
      if (error.code === 'INVALID_DATA' && Object.keys(error.fields).length > 0) {
        const fieldErrors = {}
        for (const [apiField, message] of Object.entries(error.fields)) fieldErrors[FIELD_NAMES[apiField] ?? apiField] = message
        setErrors(fieldErrors)
      }
      setServerError(error.message)
      setIsLoading(false)
    }
  }

  return (
    <Dialog title="Cerrar caja del día" onClose={onClose}>
      <p className="mb-4 rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-900">
        El cierre no se puede deshacer. Cuenta el efectivo físico antes de confirmar.
      </p>

      <dl className="mb-4 flex items-baseline justify-between rounded-2xl bg-brand-50 px-4 py-3">
        <dt className="text-sm font-semibold text-slate-600">Efectivo esperado</dt>
        <dd className="text-lg font-extrabold">{formatMoney(summary.expectedCash)}</dd>
      </dl>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {serverError && (
          <div role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {serverError}
          </div>
        )}

        <FormField
          label="Efectivo contado (S/)"
          name="countedCash"
          value={values.countedCash}
          onChange={handleChange}
          error={errors.countedCash}
          inputMode="decimal"
          autoComplete="off"
        />

        {preview && (
          <p role="status" className={`rounded-2xl px-4 py-3 text-sm font-bold ${preview.className}`}>
            {preview.label}
          </p>
        )}

        <div>
          <label htmlFor="note" className="mb-1.5 block text-sm font-semibold text-slate-700">
            Observación (opcional)
          </label>
          <textarea
            id="note"
            name="note"
            rows={3}
            value={values.note}
            onChange={handleChange}
            aria-invalid={errors.note ? 'true' : 'false'}
            aria-describedby={errors.note ? 'note-error' : undefined}
            placeholder="Si hay diferencia, explica el motivo"
            className={`w-full rounded-2xl bg-white px-4 py-3 text-base ring-1 outline-hidden focus:ring-2 ${
              errors.note ? 'ring-red-400 focus:ring-red-500' : 'ring-brand-100 focus:ring-brand-500'
            }`}
          />
          {errors.note && (
            <p id="note-error" className="mt-1.5 text-sm font-medium text-red-600">
              {errors.note}
            </p>
          )}
        </div>

        <SubmitButton isLoading={isLoading} text="Cerrando...">
          Cerrar caja
        </SubmitButton>
      </form>
    </Dialog>
  )
}

export default CloseCashDialog
