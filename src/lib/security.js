// Reglas de contraseña. Funciones puras: las usa el formulario (avisa rápido) y el servicio (decide).
// Ajusta estas reglas para que coincidan con las de tu pantalla de registro.

export const PASSWORD_RULES = [
  { id: 'length', label: 'Al menos 8 caracteres', test: (password) => password.length >= 8 },
  { id: 'upper', label: 'Una letra mayúscula', test: (password) => /\p{Lu}/u.test(password) },
  { id: 'lower', label: 'Una letra minúscula', test: (password) => /\p{Ll}/u.test(password) },
  { id: 'digit', label: 'Un número', test: (password) => /\d/.test(password) },
]

// Para dibujar la lista de requisitos: cada regla con un "ok" (cumplida o no)
export function getPasswordChecks(password) {
  return PASSWORD_RULES.map((rule) => ({ id: rule.id, label: rule.label, ok: rule.test(password) }))
}

// '' = la contraseña cumple todo; si no, el mensaje de lo que falta
export function validateNewPassword(password) {
  const missing = PASSWORD_RULES.filter((rule) => !rule.test(password))
  return missing.length === 0 ? '' : 'La contraseña no cumple los requisitos.'
}

// Devuelve { current?, next?, confirm? } con SOLO los campos que fallan. {} = todo bien.
export function validatePasswordChange({ current, next, confirm }) {
  const errors = {}

  if (current === '') errors.current = 'Escribe tu contraseña actual.'

  const nextError = validateNewPassword(next)
  if (next === '') errors.next = 'Escribe tu nueva contraseña.'
  else if (nextError) errors.next = nextError
  else if (next === current) errors.next = 'La nueva contraseña debe ser distinta de la actual.'

  if (confirm === '') errors.confirm = 'Repite la nueva contraseña.'
  else if (confirm !== next) errors.confirm = 'Las contraseñas no coinciden.'

  return errors
}
