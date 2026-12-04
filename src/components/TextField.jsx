import { useId } from 'react'

// Un campo de texto con etiqueta, ayuda y mensaje de error. Es "tonto": no guarda estado,
// todo lo que recibe en `...inputProps` (value, onChange, onBlur, disabled, autoComplete...) se lo pasa al <input>.
// `endAction` es un nodo opcional (p. ej. un botón con ojo) que se dibuja dentro del campo, a la derecha.
function TextField({ label, optional = false, hint, error, endAction = null, ...inputProps }) {
  const id = useId()
  const hintId = `${id}-hint`
  const errorId = `${id}-error`
  // aria-describedby puede apuntar a varios ids separados por espacio
  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(' ')

  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold text-slate-600">
        {label}
        {optional && <span className="font-normal text-slate-400"> (opcional)</span>}
      </label>

      <div className="relative mt-1">
        <input
          id={id}
          type="text"
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy || undefined}
          className={`w-full rounded-2xl bg-white px-4 py-3 text-base ring-1 focus:outline-none focus:ring-2 disabled:bg-slate-50 disabled:text-slate-500 ${
            endAction ? 'pr-14' : ''
          } ${error ? 'ring-red-300 focus:ring-red-500' : 'ring-brand-100 focus:ring-brand-500'}`}
          {...inputProps}
        />

        {endAction && (
          <div className="absolute inset-y-0 right-1 flex items-center">{endAction}</div>
        )}
      </div>

      {hint && (
        <p id={hintId} className="mt-1 text-sm text-slate-500">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} role="alert" className="mt-1 text-sm font-semibold text-red-600">
          {error}
        </p>
      )}
    </div>
  )
}

export default TextField
