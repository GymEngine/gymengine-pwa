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
  if (role === ROLES.MEMBER) return '/inicio'
  if (role === ROLES.RECEPTIONIST) return '/recepcion'
  if (role === ROLES.TRAINER) return '/coach'
  if (role === ROLES.OWNER) return '/dueno'
  return '/panel'
}

// Áreas de trabajo del personal y qué roles pueden entrar. Cada área nueva se agrega aquí y en App.jsx.
const AREAS = [
  { path: '/recepcion', label: 'Recepción', roles: [ROLES.RECEPTIONIST, ROLES.OWNER] },
  { path: '/coach', label: 'Coach', roles: [ROLES.TRAINER, ROLES.OWNER] },
  { path: '/dueno', label: 'Dueño', roles: [ROLES.OWNER] },
]

export function areasForRole(role) {
  return AREAS.filter((area) => area.roles.includes(role))
}

export function rolesForArea(path) {
  return AREAS.find((area) => area.path === path)?.roles ?? []
}
