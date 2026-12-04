import { useId } from 'react'

// Un campo numérico con etiqueta, unidad y mensaje de error. Es "tonto": no guarda estado,
// todo lo que recibe en `...inputProps` (value, onChange, onBlur, disabled) se lo pasa al <input>.
function MeasureField({ label, unit, optional = false, error, ...inputProps }) {
  const id = useId()
  const errorId = `${id}-error`

  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold text-slate-600">
        {label}
        {optional && <span className="font-normal text-slate-400"> (opcional)</span>}
      </label>

      <div className="mt-1 flex items-center gap-2">
        <input
          id={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          maxLength={6}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={`w-full rounded-2xl bg-white px-4 py-3 text-base ring-1 focus:outline-none focus:ring-2 disabled:opacity-60 ${
            error ? 'ring-red-300 focus:ring-red-500' : 'ring-brand-100 focus:ring-brand-500'
          }`}
          {...inputProps}
        />
        <span className="w-8 shrink-0 text-sm font-semibold text-slate-500">{unit}</span>
      </div>

      {error && (
        <p id={errorId} role="alert" className="mt-1 text-sm font-semibold text-red-600">
          {error}
        </p>
      )}
    </div>
  )
}

export default MeasureField