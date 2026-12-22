// Roles que envía la API en user.role (vienen de /auth/me -> contexto.rol)
export const ROLES = {
  MEMBER: 'MEMBER',
  RECEPTIONIST: 'RECEPTIONIST',
  TRAINER: 'TRAINER',
  OWNER: 'GYM_OWNER',
}

const ROLE_LABELS = {
  MEMBER: 'Socio',
  RECEPTIONIST: 'Recepción',
  TRAINER: 'Coach',
  GYM_OWNER: 'Dueño',
}

export function roleLabel(role) {
  return ROLE_LABELS[role] ?? role
}

// Pantalla de inicio de cada rol. Los roles que aún no tienen pantallas propias (o desconocidos) van a /panel.
export function homeForRole(role) {
  return role === ROLES.MEMBER ? '/inicio' : '/panel'
}
