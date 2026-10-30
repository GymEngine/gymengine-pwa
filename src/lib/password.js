// Devuelve el nivel de seguridad: 0 (vacía), 1 (débil), 2 (media) o 3 (fuerte)
export function getPasswordStrength(password) {
  if (!password) return 0
  if (password.length < 8) return 1

  let points = 1 // ya cumple el largo mínimo
  if (password.length >= 12) points++
  if (/[A-Za-z]/.test(password)) points++
  if (/\d/.test(password)) points++
  if (/[^A-Za-z0-9]/.test(password)) points++

  if (points <= 2) return 1
  if (points === 3) return 2
  return 3
}