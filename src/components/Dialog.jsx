import { X } from 'lucide-react'
import { useEffect, useRef } from 'react'

// Ventana modal con el elemento <dialog> del navegador: ya trae foco atrapado, tecla Esc
// y devuelve el foco al botón que la abrió. En celular sube desde abajo; en computadora va centrada.
function Dialog({ title, onClose, children }) {
  const ref = useRef(null)

  // Se abre al aparecer. NO se cierra en la limpieza del efecto: close() dispara el evento "close",
  // que llamaría a onClose y la ventana se cerraría sola (en desarrollo, StrictMode monta y desmonta dos veces).
  // Al desmontarse, el navegador ya quita el diálogo por sí solo.
  useEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  // Un clic sobre el fondo oscuro (el <dialog> en sí, no su contenido) cierra la ventana
  function handleClick(event) {
    if (event.target === ref.current) onClose()
  }

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={handleClick}
      aria-labelledby="dialog-title"
      className="fixed inset-x-0 top-auto bottom-0 m-0 max-h-[90dvh] w-full max-w-none overflow-y-auto rounded-t-3xl bg-white p-0 text-slate-900 backdrop:bg-slate-900/50 sm:inset-0 sm:m-auto sm:h-fit sm:max-w-md sm:rounded-3xl"
    >
      <div className="p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
        <div className="mb-4 flex items-start justify-between gap-3">
          <h2 id="dialog-title" className="text-xl font-extrabold">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="-m-2 flex size-11 shrink-0 items-center justify-center rounded-full text-slate-500 active:scale-95"
          >
            <X size={22} aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}

export default Dialog
