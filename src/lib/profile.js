// Utilidades PURAS del perfil (sin React, sin red). Las usa el formulario y también el servicio.

export const NAME_LIMITS = { min: 2, max: 40 }

// \p{L} = cualquier letra (con tildes y ñ). Permite espacios, guion y apóstrofe ("De la Cruz", "O'Brien").
const NAME_PATTERN = /^\p{L}[\p{L} '-]*$/u

// Celular de Perú: 9 dígitos y empieza con 9
const PHONE_PATTERN = /^9\d{8}$/

// '987 654-321' -> '987654321'
export function normalizePhone(text) {
  return String(text ?? '').replace(/[\s-]/g, '')
}

// 'ana   maría ' -> 'ana maría'
export function cleanName(text) {
  return String(text ?? '').trim().replace(/\s+/g, ' ')
}

function validateName(value, label) {
  const name = cleanName(value)

  if (name === '') return `Escribe ${label}.`
  if (name.length < NAME_LIMITS.min || name.length > NAME_LIMITS.max) {
    return `${label[0].toUpperCase()}${label.slice(1)} debe tener entre ${NAME_LIMITS.min} y ${NAME_LIMITS.max} letras.`
  }
  if (!NAME_PATTERN.test(name)) return `Usa solo letras en ${label}.`

  return ''
}

// Recibe TEXTOS ({ firstName, lastName, phone }) y devuelve { campo: 'mensaje' } solo con los que fallan.
// El celular es opcional: vacío es válido.
export function validateProfile(values) {
  const errors = {}

  const firstNameError = validateName(values.firstName, 'tu nombre')
  if (firstNameError) errors.firstName = firstNameError

  const lastNameError = validateName(values.lastName, 'tu apellido')
  if (lastNameError) errors.lastName = lastNameError

  const phone = normalizePhone(values.phone)
  if (phone !== '' && !PHONE_PATTERN.test(phone)) {
    errors.phone = 'Escribe un celular de 9 dígitos que empiece con 9, por ejemplo 987 654 321.'
  }

  return errors
}

// ('Darki', 'Demo') -> 'DD'. Para el avatar con iniciales.
export function getInitials(firstName, lastName) {
  return [firstName, lastName]
    .map((name) => String(name ?? '').trim()[0] ?? '')
    .join('')
    .toUpperCase()
}