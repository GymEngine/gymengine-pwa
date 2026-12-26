import { useState } from 'react'
import Dialog from '../../components/Dialog'
import { deleteRoutine } from '../../services/training'

function DeleteRoutineDialog({ routine, onClose, onDone }) {
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  async function handleDelete() {
    setIsLoading(true)
    try {
      await deleteRoutine(routine.id)
      onDone(`Rutina "${routine.name}" eliminada.`)
    } catch (caught) {
      if (caught.code === 'NOT_FOUND') {
        onDone('Esa rutina ya no existe.')
        return
      }
      setError(caught.message)
      setIsLoading(false)
    }
  }

  return (
    <Dialog title="Eliminar rutina" onClose={onClose}>
      <p className="text-slate-700">
        ¿Eliminar <strong>{routine.name}</strong>?
      </p>
      <p className="mt-3 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-800">
        {routine.isTemplate
          ? 'Las rutinas ya asignadas a socios no se tocan: son copias.'
          : 'El socio dejará de verla. Esta acción no se puede deshacer.'}
      </p>
      {error && (
        <div role="alert" className="mt-4 rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {error}
        </div>
      )}
      <div className="mt-5 grid gap-3">
        <button
          type="button"
          onClick={handleDelete}
          disabled={isLoading}
          className="min-h-12 rounded-full bg-red-600 px-6 font-bold text-white transition active:scale-95 disabled:opacity-70"
        >
          {isLoading ? 'Eliminando...' : 'Eliminar rutina'}
        </button>
        <button
          type="button"
          onClick={onClose}
          className="min-h-12 rounded-full bg-white px-6 font-bold text-slate-700 ring-1 ring-brand-100 transition active:scale-95"
        >
          Cancelar
        </button>
      </div>
    </Dialog>
  )
}

export default DeleteRoutineDialog
