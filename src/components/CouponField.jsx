import { useId, useState } from 'react'
import { GymError, applyCoupon } from '../services/gym'
import { formatMoney } from '../lib/billing'

function CouponField({ userId, planId, applied, onApplied, onRemoved, disabled = false }) {
  const inputId = useId()
  const errorId = useId()
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [isApplying, setIsApplying] = useState(false)

  async function handleApply() {
    if (code.trim() === '') {
      setError('Escribe tu código.')
      return
    }

    setIsApplying(true)
    setError('')

    try {
      const result = await applyCoupon(userId, planId, code)
      onApplied(result)
      setCode('')
    } catch (err) {
      setError(err instanceof GymError ? err.message : 'No pudimos revisar tu código. Inténtalo de nuevo.')
    } finally {
      setIsApplying(false)
    }
  }

  // Este campo vive dentro del <form> del checkout: sin preventDefault, pulsar Enter enviaría el formulario y pagaría.
  function handleKeyDown(event) {
    if (event.key === 'Enter') {
      event.preventDefault()
      if (!disabled && !isApplying) handleApply()
    }
  }

  if (applied) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-2xl bg-emerald-50 px-4 py-3">
        <p role="status" className="text-sm font-semibold text-emerald-700">
          Código {applied.code} aplicado: −{applied.percent} % ({formatMoney(applied.discountCents)} menos)
        </p>
        <button
          type="button"
          onClick={onRemoved}
          disabled={disabled}
          className="min-h-11 shrink-0 rounded-full px-3 text-sm font-bold text-emerald-700 ring-1 ring-emerald-200 transition active:scale-95 disabled:opacity-60"
        >
          Quitar
        </button>
      </div>
    )
  }

  return (
    <div>
      <label htmlFor={inputId} className="text-sm font-semibold text-slate-600">
        Código de descuento <span className="font-normal text-slate-500">(opcional)</span>
      </label>

      <div className="mt-2 flex gap-2">
        <input
          id={inputId}
          type="text"
          value={code}
          onChange={(event) => {
            setCode(event.target.value)
            if (error) setError('')
          }}
          onKeyDown={handleKeyDown}
          disabled={disabled || isApplying}
          autoCapitalize="characters"
          autoComplete="off"
          maxLength={20}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className="min-h-11 min-w-0 flex-1 rounded-2xl bg-white px-4 py-2 text-base uppercase ring-1 ring-brand-100 focus:ring-2 focus:ring-brand-600 focus:outline-none disabled:bg-slate-50"
        />
        <button
          type="button"
          onClick={handleApply}
          disabled={disabled || isApplying}
          className="min-h-11 shrink-0 rounded-full bg-brand-50 px-5 font-bold text-brand-700 transition active:scale-95 disabled:opacity-60"
        >
          {isApplying ? 'Revisando…' : 'Aplicar'}
        </button>
      </div>

      {error && (
        <p id={errorId} role="alert" className="mt-2 text-sm font-semibold text-red-600">
          {error}
        </p>
      )}
    </div>
  )
}

export default CouponField
