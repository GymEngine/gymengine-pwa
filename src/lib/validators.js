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

export function validateNewMember(values) {
  const errors = {}

  const documentNumber = values.documentNumber.trim()
  if (!documentNumber) {
    errors.documentNumber = 'Ingresa el número de documento'
  } else if (values.documentType === 'DNI' && !/^\d{8}$/.test(documentNumber)) {
    errors.documentNumber = 'El DNI tiene 8 números'
  } else if (documentNumber.length < 6 || documentNumber.length > 20) {
    errors.documentNumber = 'Debe tener entre 6 y 20 caracteres'
  }

  const firstName = values.firstName.trim()
  if (firstName.length < 2) errors.firstName = 'Escribe al menos 2 letras'
  else if (firstName.length > 100) errors.firstName = 'Máximo 100 caracteres'

  const lastName = values.lastName.trim()
  if (lastName.length < 2) errors.lastName = 'Escribe al menos 2 letras'
  else if (lastName.length > 100) errors.lastName = 'Máximo 100 caracteres'

  const email = values.email.trim()
  if (email && !EMAIL_REGEX.test(email)) errors.email = 'Ese correo no parece válido'

  const phoneDigits = values.phone.replace(/[\s+-]/g, '')
  if (values.phone.trim() && !/^\d{7,15}$/.test(phoneDigits)) errors.phone = 'Escribe un teléfono válido'

  // El monto y el método solo importan si se está vendiendo un plan
  if (values.planId) {
    const amount = Number(values.amount.replace(',', '.'))
    if (values.amount.trim() === '' || Number.isNaN(amount) || amount < 0) errors.amount = 'Ingresa un monto válido'
  }

  return errors
}

function validateAmount(text) {
  const amount = Number(String(text).replace(',', '.'))
  return text.trim() === '' || Number.isNaN(amount) || amount < 0 ? 'Ingresa un monto válido' : ''
}

export function validateRenewal(values) {
  const errors = {}
  if (!values.planId) errors.planId = 'Elige un plan'
  const amountError = validateAmount(values.amount)
  if (amountError) errors.amount = amountError
  if (!/^\d{4}-\d{2}-\d{2}$/.test(values.startsAt)) errors.startsAt = 'Elige la fecha de inicio'
  return errors
}

export function validateFreeze(values) {
  const errors = {}
  const days = Number(values.days)
  if (values.days.trim() === '' || !Number.isInteger(days) || days < 1 || days > 90) {
    errors.days = 'Escribe un número de días entre 1 y 90'
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(values.startsAt)) errors.startsAt = 'Elige la fecha de inicio'
  return errors
}

export function validateCancellation(values) {
  const reason = values.reason.trim()
  if (reason.length < 3) return { reason: 'Cuenta brevemente el motivo (mínimo 3 letras)' }
  if (reason.length > 255) return { reason: 'Máximo 255 caracteres' }
  return {}
}

export function validateDayPass(values) {
  const errors = {}
  const name = values.visitorName.trim()
  if (name.length < 2) errors.visitorName = 'Escribe el nombre del visitante'
  else if (name.length > 120) errors.visitorName = 'Máximo 120 caracteres'
  const amountError = validateAmount(values.amount)
  if (amountError) errors.amount = amountError
  return errors
}

export function validateCashClosing(values) {
  const errors = {}
  const amountError = validateAmount(values.countedCash)
  if (amountError) errors.countedCash = 'Cuenta el efectivo e ingresa el total (0 si no hay)'
  if (values.note.trim().length > 500) errors.note = 'Máximo 500 caracteres'
  return errors
}

export function validateCoachNote(values) {
  const text = values.text.trim()
  if (text.length < 3) return { text: 'Escribe la nota (mínimo 3 letras)' }
  if (text.length > 500) return { text: 'Máximo 500 caracteres' }
  return {}
}
