import { useState } from 'react'
import { MeasurementError, deleteMeasurement } from '../services/progress'
import BottomSheet from './BottomSheet'

// Dentro de la hoja: se monta solo al abrirla, así el error anterior no se queda guardado
function DeleteContent({ userId, date, onClose, onDeleted }) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  async function handleDelete() {
    setIsSubmitting(true)
    setError('')

    try {
      await deleteMeasurement(userId, date)
      onClose()
    } catch (err) {
      setError(err instanceof MeasurementError ? err.message : 'No pudimos eliminar tu registro. Inténtalo de nuevo.')
    } finally {
      onDeleted()
      setIsSubmitting(false)
    }
  }

  return (
    <>
      <p className="mt-2 text-slate-500">
        Se borrarán tus medidas de hoy. Los registros anteriores no cambian y podrás registrar otras medidas hoy.
      </p>

      {error && (
        <p role="alert" className="mt-4 rounded-2xl bg-red-50 p-3 text-center text-sm font-semibold text-red-700">
          {error}
        </p>
      )}

      <fieldset disabled={isSubmitting} className="mt-6 space-y-3">
        <button
          type="button"
          onClick={handleDelete}
          className="w-full rounded-full bg-red-600 px-6 py-4 font-bold text-white transition active:scale-95 disabled:opacity-60"
        >
          {isSubmitting ? 'Eliminando…' : 'Sí, eliminar'}
        </button>
        <button
          type="button"
          onClick={onClose}
          className="w-full rounded-full bg-brand-50 px-6 py-4 font-bold text-brand-700 transition active:scale-95 disabled:opacity-60"
        >
          Cancelar
        </button>
      </fieldset>
    </>
  )
}

// date = la fecha del registro a borrar, o null si la hoja está cerrada
function DeleteMeasurementSheet({ date, userId, onClose, onDeleted }) {
  return (
    <BottomSheet open={date !== null} onClose={onClose} title="¿Eliminar el registro de hoy?">
      {date !== null && <DeleteContent userId={userId} date={date} onClose={onClose} onDeleted={onDeleted} />}
    </BottomSheet>
  )
}

export default DeleteMeasurementSheet
