// Utilidades PURAS para las medidas corporales (sin React, sin red).
// Las usa el formulario (para avisar rápido) y también el servicio (que es quien decide).

export const LIMITS = {
  weightKg: { article: 'El', label: 'peso', unit: 'kg', min: 20, max: 300, required: true },
  heightCm: { article: 'La', label: 'altura', unit: 'cm', min: 100, max: 250, required: true },
  bodyFatPercent: { article: 'El', label: 'porcentaje de grasa', unit: '%', min: 3, max: 60, required: false },
  waistCm: { article: 'La', label: 'cintura', unit: 'cm', min: 40, max: 200, required: false },
}

// '62,5' → 62.5 · '' → null (vacío) · 'abc' → NaN (no es un número)
export function parseDecimal(text) {
  const clean = String(text).trim().replace(',', '.')

  if (clean === '') return null

  return /^\d+(\.\d+)?$/.test(clean) ? Number(clean) : NaN
}

// Recibe números (o null / NaN) y devuelve { campo: 'mensaje' } solo con los campos que fallan
export function validateMeasurement(values) {
  const errors = {}

  for (const [key, rule] of Object.entries(LIMITS)) {
    const value = values[key]

    if (value === null || value === undefined) {
      if (rule.required) errors[key] = `Escribe tu ${rule.label}.`
    } else if (typeof value !== 'number' || Number.isNaN(value)) {
      errors[key] = 'Usa solo números, por ejemplo 70.5'
    } else if (value < rule.min || value > rule.max) {
      errors[key] = `${rule.article} ${rule.label} debe estar entre ${rule.min} y ${rule.max} ${rule.unit}.`
    }
  }

  return errors
}

// Valida una meta de peso (mismas reglas de rango que el peso: 20 a 300 kg)
export function validateWeightGoal(value) {
  const rule = LIMITS.weightKg

  if (value === null || value === undefined) return 'Escribe tu meta de peso.'
  if (typeof value !== 'number' || Number.isNaN(value)) return 'Usa solo números, por ejemplo 75'
  if (value < rule.min || value > rule.max) {
    return `La meta debe estar entre ${rule.min} y ${rule.max} ${rule.unit}.`
  }

  return ''
}