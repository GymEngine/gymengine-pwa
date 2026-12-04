// Un interruptor (encendido/apagado). Es un <button role="switch"> y es "controlado": recibe `checked` y avisa con onChange.
// Estado = color + texto ("Activado"/"Desactivado"), nunca solo color.
function SwitchRow({ label, description, checked, onChange, disabled = false }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="flex min-h-16 w-full items-center justify-between gap-4 px-4 py-3 text-left transition active:bg-brand-50 disabled:opacity-60"
    >
      <span className="min-w-0">
        <span className="block font-bold">{label}</span>
        <span className="block text-sm text-slate-500">{description}</span>
      </span>
      <span className="flex shrink-0 items-center gap-2">
        <span className="text-xs font-bold text-slate-500">{checked ? 'Activado' : 'Desactivado'}</span>
        <span aria-hidden="true" className={`relative h-7 w-12 rounded-full transition ${checked ? 'bg-brand-600' : 'bg-slate-300'}`}>
          <span
            className={`absolute top-0.5 left-0.5 size-6 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-5' : ''}`}
          />
        </span>
      </span>
    </button>
  )
}

export default SwitchRow
