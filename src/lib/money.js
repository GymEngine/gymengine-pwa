// Dinero sin errores de decimales.
// En JavaScript 0.1 + 0.2 da 0.30000000000000004. Para sumar dinero convertimos a CÉNTIMOS (enteros),
// sumamos enteros y solo al final volvemos a soles. 89.50 soles = 8950 céntimos.

// "89,50" | "89.5" | 89.5 -> 8950. Si no es un número válido devuelve NaN.
export function toCents(value) {
  const text = String(value).trim().replace(',', '.')
  if (text === '') return Number.NaN
  return Math.round(Number(text) * 100)
}

// 8950 -> "89.50" (texto con punto y 2 decimales, como espera la API)
export function centsToText(cents) {
  return (cents / 100).toFixed(2)
}

// 89.5 -> "S/ 89.50" (formato de pantalla en soles peruanos; cada navegador pone el símbolo y los separadores)
const moneyFormatter = new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' })

export function formatMoney(amount) {
  return moneyFormatter.format(amount)
}
