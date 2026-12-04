import BottomSheet from './BottomSheet'

function DiscardChangesSheet({ open, onKeepEditing, onDiscard }) {
  return (
    <BottomSheet open={open} onClose={onKeepEditing} title="¿Descartar los cambios?">
      <p className="mt-2 text-slate-500">
        Tienes cambios sin guardar. Si sales ahora, se perderán.
      </p>

      <div className="mt-6 space-y-3">
        <button
          type="button"
          onClick={onDiscard}
          className="w-full rounded-full bg-red-600 px-6 py-4 font-bold text-white transition active:scale-95"
        >
          Descartar cambios
        </button>
        <button
          type="button"
          onClick={onKeepEditing}
          className="w-full rounded-full bg-brand-50 px-6 py-4 font-bold text-brand-700 transition active:scale-95"
        >
          Seguir editando
        </button>
      </div>
    </BottomSheet>
  )
}

export default DiscardChangesSheet
