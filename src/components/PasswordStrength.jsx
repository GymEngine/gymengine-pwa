import { getPasswordStrength } from '../lib/password'

const levels = {
  1: { label: 'Débil', bar: 'bg-red-500', text: 'text-red-600' },
  2: { label: 'Media', bar: 'bg-amber-500', text: 'text-amber-600' },
  3: { label: 'Fuerte', bar: 'bg-emerald-500', text: 'text-emerald-600' },
}

function PasswordStrength({ password }) {
  const level = getPasswordStrength(password)

  if (level === 0) return null

  const { label, bar, text } = levels[level]

  return (
    <div className="mt-2">
      <div className="flex gap-1.5">
        {[1, 2, 3].map((segment) => (
          <div
            key={segment}
            className={`h-1.5 flex-1 rounded-full transition ${
              segment <= level ? bar : 'bg-slate-200'
            }`}
          />
        ))}
      </div>
      <p className={`mt-1 text-xs font-semibold ${text}`}>Seguridad: {label}</p>
    </div>
  )
}

export default PasswordStrength