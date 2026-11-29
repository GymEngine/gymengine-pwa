import { CLASS_TYPES } from '../services/classes'

const options = [{ key: 'todas', name: 'Todas' }, ...CLASS_TYPES]

function TypeFilter({ selected, onSelect }) {
  return (
    <ul className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
      {options.map(({ key, name }) => (
        <li key={key} className="shrink-0">
          <button
            type="button"
            onClick={() => onSelect(key)}
            aria-pressed={selected === key}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition active:scale-95 ${
              selected === key ? 'bg-accent-400 text-slate-900' : 'bg-white text-slate-500 ring-1 ring-brand-100'
            }`}
          >
            {name}
          </button>
        </li>
      ))}
    </ul>
  )
}

export default TypeFilter