import { CircleCheck, X } from 'lucide-react'

// Aviso verde de "listo" (por ejemplo: "Plan creado"). Se muestra solo si hay mensaje; el botón X lo cierra.
// message: texto ('' = no mostrar) · onClose: se llama al pulsar la X
function Notice({ message, onClose }) {
  if (!message) return null

  return (
    <div role="status" className="mt-4 flex items-start gap-3 rounded-2xl bg-emerald-50 p-3 text-sm text-emerald-900 ring-1 ring-emerald-200">
      <CircleCheck size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
      <p className="flex-1">{message}</p>
      <button type="button" onClick={onClose} aria-label="Cerrar aviso" className="-m-2 flex size-10 items-center justify-center">
        <X size={16} aria-hidden="true" />
      </button>
    </div>
  )
}

export default Notice
