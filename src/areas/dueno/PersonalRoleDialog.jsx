import { useState } from 'react'
import Dialog from '../../components/Dialog'
import SelectField from '../../components/SelectField'
import SubmitButton from '../../components/SubmitButton'
import { roleLabel } from '../../lib/roles'
import { updateStaff } from '../../services/owner'
import { STAFF_ROLE_OPTIONS } from './staff'

function PersonalRoleDialog({ staff, onClose, onDone }) {
  const [role, setRole] = useState(staff.role)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    if (role === staff.role) {
      setError(`Ya tiene el rol de ${roleLabel(role)}`)
      return
    }

    setIsLoading(true)
    try {
      const updated = await updateStaff({ id: staff.id, role })
      onDone(`${updated.fullName} ahora es ${roleLabel(updated.role)}.`)
    } catch (caught) {
      if (caught.code === 'CONFLICT') setError('Todavía tiene socios asignados. Quítaselos o pásalos a otro coach primero.')
      else setError(caught.code === 'NOT_FOUND' ? 'Esa persona ya no existe.' : caught.message)
      setIsLoading(false)
    }
  }

  return (
    <Dialog title="Cambiar rol" onClose={onClose}>
      <p className="-mt-2 mb-4 text-sm text-slate-500">{staff.fullName}</p>
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <SelectField
          label="Rol"
          name="role"
          value={role}
          onChange={(event) => {
            setRole(event.target.value)
            setError('')
          }}
          error={error}
          options={STAFF_ROLE_OPTIONS}
        />
        <p className="text-sm text-slate-500">El cambio se nota la próxima vez que esa persona inicie sesión.</p>
        <SubmitButton isLoading={isLoading} text="Guardando...">
          Guardar rol
        </SubmitButton>
      </form>
    </Dialog>
  )
}

export default PersonalRoleDialog
