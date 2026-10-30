const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateEmail(email) {
  if (!email.trim()) return 'Ingresa tu correo'
  if (!EMAIL_REGEX.test(email.trim())) {
    return 'Ingresa un correo válido, por ejemplo nombre@correo.com'
  }
  return ''
}

export function validateLogin({ email, password }) {
  const errors = {}

  const emailError = validateEmail(email)
  if (emailError) errors.email = emailError

  if (!password) errors.password = 'Ingresa tu contraseña'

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