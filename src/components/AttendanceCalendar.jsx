import { WEEKDAYS, buildMonth } from '../lib/calendar'

// Dibuja UN mes: una cuadrícula de 7 columnas (L M X J V S D). No pide datos: recibe todo por props.
// visitDates = ['2026-12-01', ...] fechas con visita; today = 'YYYY-MM-DD' (lo da el servidor).
function AttendanceCalendar({ month, visitDates, today }) {
  const { blanks, days } = buildMonth(month)
  const visited = new Set(visitDates)

  return (
    <div>
      <div aria-hidden="true" className="grid grid-cols-7 gap-1 text-center text-xs font-bold text-slate-500">
        {WEEKDAYS.map((weekday) => (
          <span key={weekday.key}>{weekday.label}</span>
        ))}
      </div>

      <ul className="mt-2 grid grid-cols-7 gap-1">
        {/* Huecos antes del día 1 para que caiga en su día de la semana */}
        {Array.from({ length: blanks }, (_, index) => (
          <li key={`blank-${index}`} aria-hidden="true" />
        ))}

        {days.map((date) => {
          const didAttend = visited.has(date)
          const isToday = date === today

          return (
            <li
              key={date}
              aria-current={isToday ? 'date' : undefined}
              className={`flex aspect-square items-center justify-center rounded-full text-sm font-semibold ${
                didAttend ? 'bg-brand-600 text-white' : 'text-slate-600'
              } ${isToday ? 'ring-2 ring-accent-500 ring-offset-2' : ''}`}
            >
              {Number(date.slice(8))}
              {didAttend && <span className="sr-only"> (asististe)</span>}
              {isToday && <span className="sr-only"> (hoy)</span>}
            </li>
          )
        })}
      </ul>

      <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs font-semibold text-slate-500">
        <span className="flex items-center gap-1.5">
          <span aria-hidden="true" className="size-3 rounded-full bg-brand-600" /> Asististe
        </span>
        <span className="flex items-center gap-1.5">
          <span aria-hidden="true" className="size-3 rounded-full ring-2 ring-accent-500" /> Hoy
        </span>
      </p>
    </div>
  )
}

export default AttendanceCalendar
