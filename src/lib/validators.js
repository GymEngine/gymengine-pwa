import { validateNewPassword } from './security'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateEmail(email) {
  if (!email.trim()) return 'Ingresa tu correo'
  if (!EMAIL_REGEX.test(email.trim())) {
    return 'Ingresa un correo válido, por ejemplo nombre@correo.com'
  }
  return ''
}

// El usuario escribe su correo O su DNI en el mismo campo ("identificador" en la API)
function validateIdentifier(identifier) {
  const value = identifier.trim()
  if (!value) return 'Ingresa tu correo o DNI'
  if (value.length < 3) return 'Escribe al menos 3 caracteres'
  if (value.includes('@') && !EMAIL_REGEX.test(value)) return 'Ese correo no parece válido'
  return ''
}

export function validateLogin({ identifier, password }) {
  const errors = {}

  const identifierError = validateIdentifier(identifier)
  if (identifierError) errors.identifier = identifierError

  if (!password) {
    errors.password = 'Ingresa tu contraseña'
  } else if (password.length < 6) {
    errors.password = 'Tu contraseña tiene al menos 6 caracteres'
  }

  return errors
}

export function validateActivation({ identifier, password, confirmPassword, acceptsPrivacy }) {
  const errors = {}

  const identifierError = validateIdentifier(identifier)
  if (identifierError) errors.identifier = identifierError

  if (validateNewPassword(password)) {
    errors.password = 'Usa 8 o más caracteres, con mayúscula, minúscula y número'
  } else if (password.length > 72) {
    errors.password = 'Usa 72 caracteres como máximo'
  }

  if (confirmPassword !== password) errors.confirmPassword = 'Las contraseñas no coinciden'

  if (!acceptsPrivacy) errors.acceptsPrivacy = 'Debes autorizar el tratamiento de tus datos para continuar'

  return errors
}

export function validateRegister(values) {
  const { firstName, lastName, email, password, confirmPassword, acceptTerms } = values
  const errors = {}

  if (!firstName.trim()) errors.firstName = 'Cuéntanos cómo te llamas'
  if (!lastName.trim()) errors.lastName = 'Ingresa tus apellidos'

  const emailError = validateEmail(email)
  if (emailError) errors.email = emailError

  if (password.length < 8) {
    errors.password = 'Usa al menos 8 caracteres'
  } else if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    errors.password = 'Combina letras y números'
  }

  if (confirmPassword !== password) {
    errors.confirmPassword = 'Las contraseñas no coinciden'
  }

  if (!acceptTerms) {
    errors.acceptTerms = 'Debes aceptar los términos para continuar'
  }

  return errors
}
