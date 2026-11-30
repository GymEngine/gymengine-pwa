import { Check } from 'lucide-react'

// Fila de 7 chips (Lun ... Dom). Es un componente CONTROLADO: no guarda nada,
// recibe el día seleccionado y avisa con onSelect cuando el usuario elige otro.
function DayChips({ days, selected, todayKey, onSelect }) {
  return (
    <ul className="grid grid-cols-7 gap-0.5">
      {days.map((day) => {
        const isSelected = day.key === selected
        const isToday = day.key === todayKey

        return (
          <li key={day.key}>
            <button
              type="button"
              onClick={() => onSelect(day.key)}
              aria-pressed={isSelected}
              aria-current={isToday ? 'date' : undefined}
              aria-label={`${day.name}${isToday ? ', hoy' : ''}${day.workout ? '' : ', descanso'}${day.trained ? ', entrenado' : ''}`}
              className={`flex h-14 w-full flex-col items-center justify-center gap-1 rounded-2xl text-xs font-bold transition active:scale-95 ${
                isSelected ? 'bg-brand-600 text-white' : 'bg-white text-slate-500 ring-1 ring-brand-100'
              } ${isToday && !isSelected ? 'ring-2 ring-accent-500' : ''}`}
            >
              <span>{day.label}</span>
              {day.trained ? (
                <Check size={12} strokeWidth={3} className={isSelected ? 'text-accent-400' : 'text-emerald-500'} />
              ) : (
                <span
                  className={`size-1.5 rounded-full ${
                    day.workout ? (isSelected ? 'bg-accent-400' : 'bg-brand-500') : 'bg-transparent'
                  }`}
                />
              )}
            </button>
          </li>
        )
      })}
    </ul>
  )
}

export default DayChips