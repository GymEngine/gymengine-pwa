import { useState } from 'react'
import Dialog from '../../components/Dialog'
import FormField from '../../components/FormField'
import SelectField from '../../components/SelectField'
import SubmitButton from '../../components/SubmitButton'
import { validateExercise } from '../../lib/validators'
import { createExercise } from '../../services/training'

const FIELD_NAMES = {
  nombre: 'name',
  grupo_muscular_id: 'groupId',
  equipamiento_id: 'equipmentId',
  video_url: 'videoUrl',
  nota_tecnica: 'technicalNote',
}

function ExerciseDialog({ groups, equipment, onClose, onDone }) {
  const [values, setValues] = useState({ name: '', groupId: '', equipmentId: '', videoUrl: '', technicalNote: '' })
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
    const newErrors = validateExercise(values)
    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) return

    setIsLoading(true)
    try {
      const exercise = await createExercise(values)
      onDone(`Ejercicio "${exercise.name}" agregado a tu gimnasio.`)
    } catch (error) {
      if (error.code === 'CONFLICT') {
        setErrors({ name: 'Ya existe un ejercicio con ese nombre' })
      } else if (error.code === 'INVALID_DATA' && Object.keys(error.fields).length > 0) {
        const fieldErrors = {}
        for (const [apiField, message] of Object.entries(error.fields)) fieldErrors[FIELD_NAMES[apiField] ?? apiField] = message
        setErrors(fieldErrors)
        setServerError(error.message)
      } else {
        setServerError(error.message)
      }
      setIsLoading(false)
    }
  }

  return (
    <Dialog title="Nuevo ejercicio" onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {serverError && (
          <div role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {serverError}
          </div>
        )}
        <FormField label="Nombre" name="name" value={values.name} onChange={handleChange} error={errors.name} autoComplete="off" />
        <SelectField
          label="Grupo muscular"
          name="groupId"
          value={values.groupId}
          onChange={handleChange}
          error={errors.groupId}
          options={[{ value: '', label: 'Elige un grupo' }, ...groups.map((group) => ({ value: String(group.id), label: group.name }))]}
        />
        <SelectField
          label="Equipamiento (opcional)"
          name="equipmentId"
          value={values.equipmentId}
          onChange={handleChange}
          error={errors.equipmentId}
          options={[{ value: '', label: 'Sin equipo' }, ...equipment.map((item) => ({ value: String(item.id), label: item.name }))]}
        />
        <FormField
          label="Enlace de video (opcional)"
          name="videoUrl"
          value={values.videoUrl}
          onChange={handleChange}
          error={errors.videoUrl}
          inputMode="url"
          placeholder="https://www.youtube.com/..."
          autoComplete="off"
        />
        <div>
          <label htmlFor="technicalNote" className="mb-1.5 block text-sm font-semibold text-slate-700">
            Nota técnica (opcional)
          </label>
          <textarea
            id="technicalNote"
            name="technicalNote"
            rows={3}
            value={values.technicalNote}
            onChange={handleChange}
            aria-invalid={errors.technicalNote ? 'true' : 'false'}
            aria-describedby={errors.technicalNote ? 'technicalNote-error' : undefined}
            className={`w-full rounded-2xl bg-white px-4 py-3 text-base ring-1 outline-hidden focus:ring-2 ${
              errors.technicalNote ? 'ring-red-400 focus:ring-red-500' : 'ring-brand-100 focus:ring-brand-500'
            }`}
          />
          {errors.technicalNote && (
            <p id="technicalNote-error" className="mt-1.5 text-sm font-medium text-red-600">
              {errors.technicalNote}
            </p>
          )}
        </div>
        <SubmitButton isLoading={isLoading} text="Guardando...">
          Guardar ejercicio
        </SubmitButton>
      </form>
    </Dialog>
  )
}

export default ExerciseDialog
