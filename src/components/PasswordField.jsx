import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import TextField from './TextField'

function PasswordField({ label, ...fieldProps }) {
  const [isVisible, setIsVisible] = useState(false)

  return (
    <TextField
      label={label}
      type={isVisible ? 'text' : 'password'}
      endAction={
        <button
          type="button"
          onClick={() => setIsVisible((current) => !current)}
          aria-pressed={isVisible}
          aria-label={isVisible ? `Ocultar «${label}»` : `Mostrar «${label}»`}
          className="flex size-11 items-center justify-center rounded-full text-slate-500 transition active:scale-95"
        >
          {isVisible ? <EyeOff size={20} aria-hidden="true" /> : <Eye size={20} aria-hidden="true" />}
        </button>
      }
      {...fieldProps}
    />
  )
}

export default PasswordField
