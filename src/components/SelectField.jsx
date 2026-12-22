import { ChevronDown } from 'lucide-react'

// Lista desplegable con el mismo aspecto que FormField
function SelectField({ label, name, value, onChange, onBlur, error, options, disabled = false }) {
  const errorId = `${name}-error`

  return (
    <div>
      <label htmlFor={name} className="mb-1.5 block text-sm font-semibold text-slate-700">
        {label}
      </label>

      <div className="relative">
        <select
          id={name}
          name={name}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          disabled={disabled}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={error ? errorId : undefined}
          className={`w-full appearance-none rounded-2xl bg-white px-4 py-3.5 pr-11 text-base ring-1 outline-hidden transition focus:ring-2 disabled:opacity-60 ${
            error ? 'ring-red-400 focus:ring-red-500' : 'ring-brand-100 focus:ring-brand-500'
          }`}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          size={20}
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-4 my-auto text-slate-400"
        />
      </div>

      {error && (
        <p id={errorId} className="mt-1.5 text-sm font-medium text-red-600">
          {error}
        </p>
      )}
    </div>
  )
}

export default SelectField
