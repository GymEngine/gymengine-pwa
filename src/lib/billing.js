// Utilidades PURAS de cobros (sin React, sin red). Las usan las pantallas y el servicio.

// Los métodos de pago que acepta el gimnasio. El servicio valida contra esta misma lista.
export const PAYMENT_METHODS = [
  { id: 'tarjeta', label: 'Tarjeta de crédito o débito', short: 'Tarjeta' },
  { id: 'yape', label: 'Yape', short: 'Yape' },
]

// 'yape' -> 'Yape'. Si llegara un método desconocido, se muestra tal cual en vez de romper.
export function methodShortLabel(methodId) {
  return PAYMENT_METHODS.find((method) => method.id === methodId)?.short ?? methodId
}

// El dinero se guarda en CÉNTIMOS (números enteros): 12000 = S/ 120.00.
// Con decimales (0.1 + 0.2) JavaScript se equivoca; con enteros no.
const currency = new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' })

export function formatMoney(cents) {
  return currency.format(cents / 100)
}