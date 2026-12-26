import { useState } from 'react'
import Dialog from '../../components/Dialog'
import { deleteExercise } from '../../services/training'

function DeleteExerciseDialog({ exercise, onClose, onDone }) {
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  async function handleDelete() {
    setIsLoading(true)
    try {
      await deleteExercise(exercise.id)
      onDone(`Ejercicio "${exercise.name}" eliminado.`)
    } catch (caught) {
      if (caught.code === 'NOT_FOUND') {
        onDone('Ese ejercicio ya no existe.') // alguien más lo borró: se refresca la lista
        return
      }
      if (caught.code === 'CONFLICT') setError('No se puede eliminar: está en uso en alguna rutina.')
      else if (caught.code === 'FORBIDDEN') setError('Los ejercicios del catálogo general no se pueden eliminar.')
      else setError(caught.message)
      setIsLoading(false)
    }
  }

  return (
    <Dialog title="Eliminar ejercicio" onClose={onClose}>
      <p className="text-slate-700">
        ¿Eliminar <strong>{exercise.name}</strong> de tu gimnasio?
      </p>
      <p className="mt-3 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-800">Esta acción no se puede deshacer.</p>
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
          {isLoading ? 'Eliminando...' : 'Eliminar ejercicio'}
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

export default DeleteExerciseDialog
