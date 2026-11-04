function ExpiryNotice({ daysLeft }) {
  if (daysLeft > 7) return null

  const expired = daysLeft <= 0
  const message = expired ? 'Tu membresía venció. Renuévala para reservar clases.' : `Tu membresía vence en ${daysLeft} ${daysLeft === 1 ? 'día' : 'días'}.`
  const styles = expired ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-800'

  return (
    <p role="status" className={`mt-3 rounded-2xl px-4 py-3 text-sm font-semibold ${styles}`}>
      {message}
    </p>
  )
}

export default ExpiryNotice