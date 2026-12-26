import { useState } from 'react'
import Dialog from '../../components/Dialog'
import FormField from '../../components/FormField'
import SelectField from '../../components/SelectField'
import SubmitButton from '../../components/SubmitButton'
import { DOCUMENT_TYPE_OPTIONS } from '../../lib/documents'
import { roleLabel } from '../../lib/roles'
import { validateStaff } from '../../lib/validators'
import { createStaff } from '../../services/owner'
import { STAFF_ROLE_OPTIONS } from './staff'

// Nombres de campo de la API -> nombres del formulario
const FIELD_NAMES = {
  tipo_documento: 'documentType',
  numero_documento: 'documentNumber',
  nombres: 'firstName',
  apellidos: 'lastName',
  email: 'email',
  telefono: 'phone',
  rol: 'role',
}

function PersonalFormDialog({ onClose, onDone }) {
  const [values, setValues] = useState({ documentType: 'DNI', documentNumber: '', firstName: '', lastName: '', email: '', phone: '', role: 'TRAINER' })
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
    const newErrors = validateStaff(values)
    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) return

    setIsLoading(true)
    try {
      const person = await createStaff(values)
      onDone(`${person.fullName} fue dado de alta como ${roleLabel(person.role)}. Queda pendiente: debe entrar a "Activar cuenta" con su documento o correo y crear su contraseña.`, person)
    } catch (error) {
      if (error.code === 'CONFLICT') {
        setServerError('Ya existe alguien del personal con ese documento o ese correo.')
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
    <Dialog title="Nuevo personal" onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {serverError && (
          <div role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {serverError}
          </div>
        )}
        <SelectField label="Rol" name="role" value={values.role} onChange={handleChange} error={errors.role} options={STAFF_ROLE_OPTIONS} />
        <SelectField label="Tipo de documento" name="documentType" value={values.documentType} onChange={handleChange} options={DOCUMENT_TYPE_OPTIONS} />
        <FormField label="Número de documento" name="documentNumber" value={values.documentNumber} onChange={handleChange} error={errors.documentNumber} inputMode="numeric" autoComplete="off" />
        <FormField label="Nombres" name="firstName" value={values.firstName} onChange={handleChange} error={errors.firstName} autoComplete="off" />
        <FormField label="Apellidos" name="lastName" value={values.lastName} onChange={handleChange} error={errors.lastName} autoComplete="off" />
        <FormField label="Correo" name="email" type="email" value={values.email} onChange={handleChange} error={errors.email} autoComplete="off" />
        <FormField label="Teléfono (opcional)" name="phone" value={values.phone} onChange={handleChange} error={errors.phone} inputMode="tel" autoComplete="off" />
        <p className="text-sm text-slate-500">No se pone contraseña: la persona la crea ella misma al activar su cuenta.</p>
        <SubmitButton isLoading={isLoading} text="Creando...">
          Dar de alta
        </SubmitButton>
      </form>
    </Dialog>
  )
}

export default PersonalFormDialog
