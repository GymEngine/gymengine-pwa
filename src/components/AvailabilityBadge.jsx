function AvailabilityBadge({ status, isFull, spotsLeft, hasStarted }) {
  let label = `${spotsLeft} ${spotsLeft === 1 ? 'cupo' : 'cupos'}`
  let styles = 'bg-slate-100 text-slate-600'

  if (hasStarted) {
    label = 'Finalizada'
    styles = 'bg-slate-100 text-slate-500'
  } else if (status === 'reserved') {
    label = 'Reservada'
    styles = 'bg-emerald-100 text-emerald-700'
  } else if (status === 'waitlist') {
    label = 'En espera'
    styles = 'bg-amber-100 text-amber-700'
  } else if (isFull) {
    label = 'Llena'
    styles = 'bg-red-100 text-red-700'
  }

  return (
    <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${styles}`}>{label}</span>
  )
}

export default AvailabilityBadge