import { roleLabel } from '../../lib/roles'

// Roles que el Dueño puede asignar al personal: el valor lo manda la API; el texto sale de roles.js
export const STAFF_ROLE_OPTIONS = [
  { value: 'TRAINER', label: roleLabel('TRAINER') },
  { value: 'RECEPTIONIST', label: roleLabel('RECEPTIONIST') },
]

// Chip de estado de una cuenta del personal
const STATUS_CHIPS = {
  ACTIVO: { label: 'Activo', className: 'bg-emerald-100 text-emerald-800' },
  PENDIENTE: { label: 'Pendiente de activar', className: 'bg-amber-100 text-amber-900' },
  INACTIVO: { label: 'Sin acceso', className: 'bg-slate-100 text-slate-700' },
}

export function staffStatus(status) {
  return STATUS_CHIPS[status] ?? { label: status, className: 'bg-slate-100 text-slate-700' }
}
