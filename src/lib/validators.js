import { daysBetween, toISODate } from './dates'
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

export function validateActivation({ identifier, activationToken, password, confirmPassword, acceptsPrivacy }) {
  const errors = {}

  const identifierError = validateIdentifier(identifier)
  if (identifierError) errors.identifier = identifierError

  const token = String(activationToken ?? '').trim()
  if (!token) {
    errors.activationToken = 'Ingresa el token de activación que te dio recepción'
  } else if (token.length < 16 || token.length > 256) {
    errors.activationToken = 'El token debe tener entre 16 y 256 caracteres'
  }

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

// Los datos de una persona (documento, nombres, correo y teléfono). Los comparten "nuevo socio" y "nuevo personal".
function validatePerson(values) {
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

  return errors
}

export function validateNewMember(values) {
  const errors = validatePerson(values)

  // El monto y el método solo importan si se está vendiendo un plan
  if (values.planId) {
    const amount = Number(values.amount.replace(',', '.'))
    if (values.amount.trim() === '' || Number.isNaN(amount) || amount < 0) errors.amount = 'Ingresa un monto válido'
  }

  return errors
}

// Alta de personal: lo mismo que un socio, pero el correo es obligatorio (SUPOSICIÓN: es por donde se le avisa para activar su cuenta) y hay que elegir un rol
export function validateStaff(values) {
  const errors = validatePerson(values)
  if (!values.email.trim()) errors.email = 'Ingresa su correo'
  if (!['TRAINER', 'RECEPTIONIST'].includes(values.role)) errors.role = 'Elige un rol'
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

const MAX_PLAN_DAYS = 730
const MAX_PLAN_PRICE = 99999.99

// El precio de un plan tiene que ser mayor que cero (un plan gratis no tiene sentido)
function validatePlanPriceText(text) {
  const price = Number(String(text).replace(',', '.'))
  if (text.trim() === '' || Number.isNaN(price) || price <= 0) return 'Escribe un precio mayor que cero'
  if (price > MAX_PLAN_PRICE) return 'El precio máximo es S/ 99 999,99'
  return ''
}

export function validatePlan(values) {
  const errors = {}
  const name = values.name.trim()
  const days = Number(values.days)
  if (name.length < 2) errors.name = 'Escribe el nombre del plan (mínimo 2 letras)'
  else if (name.length > 60) errors.name = 'Máximo 60 caracteres'
  if (values.days.trim() === '' || !Number.isInteger(days) || days < 1 || days > MAX_PLAN_DAYS) {
    errors.days = `Escribe los días de duración (de 1 a ${MAX_PLAN_DAYS})`
  }
  const priceError = validatePlanPriceText(values.price)
  if (priceError) errors.price = priceError
  return errors
}

export function validatePlanPrice(values) {
  const priceError = validatePlanPriceText(values.price)
  return priceError ? { price: priceError } : {}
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

export function validateExercise(values) {
  const errors = {}
  const name = values.name.trim()
  if (name.length < 2) errors.name = 'Escribe el nombre (mínimo 2 letras)'
  else if (name.length > 120) errors.name = 'Máximo 120 caracteres'

  if (!values.groupId) errors.groupId = 'Elige el grupo muscular'

  // El enlace del video es opcional, pero si lo escribes debe ser una dirección web válida (http o https)
  const videoUrl = values.videoUrl.trim()
  if (videoUrl) {
    try {
      const { protocol } = new URL(videoUrl)
      if (protocol !== 'http:' && protocol !== 'https:') errors.videoUrl = 'El enlace debe empezar con http:// o https://'
    } catch {
      errors.videoUrl = 'Ese enlace no parece válido'
    }
  }

  if (values.technicalNote.trim().length > 500) errors.technicalNote = 'Máximo 500 caracteres'
  return errors
}

// Los errores de la rutina llevan como nombre la "llave" de cada día y de cada ejercicio (day-LLAVE-name, ex-LLAVE-sets…):
// así la pantalla encuentra el error que le toca aunque haya muchos días y filas.
export function validateRoutine(values) {
  const errors = {}
  const name = values.name.trim()
  if (name.length < 2) errors.name = 'Ponle un nombre (mínimo 2 letras)'
  else if (name.length > 120) errors.name = 'Máximo 120 caracteres'

  if (!values.isTemplate) {
    if (!values.memberId) errors.memberId = 'Elige a qué socio se la asignas'
    if (!/^\d{4}-\d{2}-\d{2}$/.test(values.startsAt)) errors.startsAt = 'Elige la fecha de inicio'
  }

  if (values.days.length === 0) errors.days = 'Agrega al menos un día'

  for (const day of values.days) {
    const dayName = day.name.trim()
    if (dayName.length < 2) errors[`day-${day.key}-name`] = 'Nombre del día (mínimo 2 letras)'
    else if (dayName.length > 100) errors[`day-${day.key}-name`] = 'Máximo 100 caracteres'

    if (day.exercises.length === 0) errors[`day-${day.key}-exercises`] = 'Agrega al menos un ejercicio'

    for (const row of day.exercises) {
      const base = `ex-${row.key}`
      if (!row.exerciseId) errors[`${base}-exerciseId`] = 'Elige un ejercicio'

      const sets = Number(row.sets)
      if (row.sets.trim() === '' || !Number.isInteger(sets) || sets < 1 || sets > 20) errors[`${base}-sets`] = '1 a 20'

      if (row.reps.trim() === '') errors[`${base}-reps`] = 'Ej.: 10 u 8-12'
      else if (row.reps.trim().length > 20) errors[`${base}-reps`] = 'Muy largo'

      const rest = Number(row.rest)
      if (row.rest.trim() === '' || !Number.isInteger(rest) || rest < 0 || rest > 600) errors[`${base}-rest`] = '0 a 600'
    }
  }
  return errors
}

// Asignar: falta elegir al socio o la plantilla (lo que no esté fijo) y la fecha de inicio
export function validateAssignment(values) {
  const errors = {}
  if (!values.choiceId) errors.choiceId = 'Elige una opción'
  if (!/^\d{4}-\d{2}-\d{2}$/.test(values.startsAt)) errors.startsAt = 'Elige la fecha de inicio'
  return errors
}

// Rango de fechas de ingresos (Dueño). Máximo 92 días, igual que la API simulada.
export function validateIncomeRange(values, maxDays = 92) {
  const errors = {}
  // Fecha que existe de verdad: "2026-02-31" tiene buena forma pero JavaScript la corre a marzo, y la comparación lo delata
  const valid = (text) => /^\d{4}-\d{2}-\d{2}$/.test(text) && toISODate(new Date(`${text}T12:00:00`)) === text

  if (!valid(values.from)) errors.from = 'Elige la fecha inicial'
  if (!valid(values.to)) errors.to = 'Elige la fecha final'
  if (!errors.from && !errors.to) {
    if (values.to < values.from) errors.to = 'La fecha final no puede ser anterior a la inicial'
    else if (daysBetween(values.from, values.to) + 1 > maxDays) errors.to = `El rango máximo es de ${maxDays} días`
  }
  return errors
}
