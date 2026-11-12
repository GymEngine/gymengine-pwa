import { dayOfMonth, formatLongDate, formatWeekdayShort, parseDate } from '../lib/dates'

function DayPicker({ days, selected, onSelect }) {
  return (
    <ul className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
      {days.map((day, index) => {
        const isSelected = day === selected

        return (
          <li key={day} className="shrink-0">
            <button
              type="button"
              onClick={() => onSelect(day)}
              aria-pressed={isSelected}
              aria-label={formatLongDate(parseDate(day))}
              className={`flex w-14 flex-col items-center rounded-2xl py-3 text-xs font-semibold transition active:scale-95 ${
                isSelected ? 'bg-brand-600 text-white' : 'bg-white text-slate-500 ring-1 ring-brand-100'
              }`}
            >
              <span className="uppercase">{index === 0 ? 'Hoy' : formatWeekdayShort(day)}</span>
              <span className="text-lg font-extrabold">{dayOfMonth(day)}</span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}

export default DayPicker