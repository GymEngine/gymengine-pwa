function StatusBadge({ daysLeft }) {
  let label = 'Activa'
  let styles = 'bg-emerald-100 text-emerald-700'

  if (daysLeft < 0) {
    label = 'Vencida'
    styles = 'bg-red-100 text-red-700'
  } else if (daysLeft === 0) {
    label = 'Vence hoy'
    styles = 'bg-orange-100 text-orange-700'
  } else if (daysLeft <= 10) {
    label = 'Por vencer'
    styles = 'bg-amber-100 text-amber-700'
  }

  return (
    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${styles}`}>
      {label}
    </span>
  )
}

export default StatusBadge