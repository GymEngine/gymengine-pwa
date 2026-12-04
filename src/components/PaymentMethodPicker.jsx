import { useId } from 'react'
import { PAYMENT_METHODS } from '../lib/billing'

// Elegir UN método de pago. Es "controlado": recibe el valor y avisa con onChange; no guarda estado propio.
function PaymentMethodPicker({ value, onChange, error, disabled = false }) {
  const errorId = useId()

  return (
    <fieldset disabled={disabled} aria-describedby={error ? errorId : undefined}>
      <legend className="text-sm font-semibold text-slate-600">Método de pago</legend>

      <div className="mt-2 space-y-2">
        {PAYMENT_METHODS.map((method) => (
          <label
            key={method.id}
            className="flex min-h-14 cursor-pointer items-center gap-3 rounded-2xl bg-white px-4 py-3 ring-1 ring-brand-100 transition has-checked:bg-brand-50 has-checked:ring-2 has-checked:ring-brand-600 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand-600"
          >
            <input
              type="radio"
              name="payment-method"
              value={method.id}
              checked={value === method.id}
              onChange={() => onChange(method.id)}
              className="size-5 accent-brand-600"
            />
            <span className="font-semibold">{method.label}</span>
          </label>
        ))}
      </div>

      {error && (
        <p id={errorId} role="alert" className="mt-2 text-sm font-semibold text-red-600">
          {error}
        </p>
      )}
    </fieldset>
  )
}

export default PaymentMethodPicker