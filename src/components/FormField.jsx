import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'

function FormField({label, name, type = 'text', value, onChange, onBlur, error, placeholder, autoComplete, inputMode,}) {
  const [isVisible, setIsVisible] = useState(false)

  const isPassword = type === 'password'
  const inputType = isPassword && isVisible ? 'text' : type
  const errorId = `${name}-error`

  return (
    <div>
      <label htmlFor={name} className="mb-1.5 block text-sm font-semibold text-slate-700">
        {label}
      </label>

      <div className="relative">
        <input id={name} name={name}
          type={inputType}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          autoComplete={autoComplete}
          inputMode={inputMode}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={error ? errorId : undefined}
          className={`w-full rounded-2xl bg-white px-4 py-3.5 text-base ring-1 outline-hidden transition placeholder:text-slate-400 focus:ring-2 ${
            error ? 'ring-red-400 focus:ring-red-500' : 'ring-brand-100 focus:ring-brand-500'
          } ${isPassword ? 'pr-12' : ''}`}
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setIsVisible(!isVisible)}
            aria-label={isVisible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-slate-400"
          >
            {isVisible ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        )}
      </div>

      {error && (
        <p id={errorId} className="mt-1.5 text-sm font-medium text-red-600">
          {error}
        </p>
      )}
    </div>
  )
}

export default FormField