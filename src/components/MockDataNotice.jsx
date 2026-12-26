import { Info, RotateCcw } from 'lucide-react'
import { isMocked } from '../services/config'

// Aviso visible cuando una sección usa datos de ejemplo. Evita confundir datos de mentira con reales.
// moduleName puede ser un nombre o una lista: el aviso sale si ALGUNO de esos módulos es simulado
function MockDataNotice({ moduleName }) {
  const names = [moduleName].flat()
  if (!names.some(isMocked)) return null

  async function handleReset() {
    if (!window.confirm('Se borrarán los cambios hechos y volverán los datos de ejemplo. ¿Continuar?')) return
    const { resetDb } = await import('../services/mock/db')
    resetDb()
    window.location.reload()
  }

  return (
    <div role="note" className="mb-5 flex items-start gap-3 rounded-2xl bg-amber-50 p-3 text-sm text-amber-900 ring-1 ring-amber-200">
      <Info size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
      <p className="flex-1">
        Estás viendo <strong>datos de ejemplo</strong>: lo que hagas aquí no se guarda en el servidor.
      </p>
      <button
        type="button"
        onClick={handleReset}
        className="flex min-h-9 shrink-0 items-center gap-1.5 rounded-full bg-white px-3 font-bold text-amber-900 ring-1 ring-amber-200 transition active:scale-95"
      >
        <RotateCcw size={14} aria-hidden="true" />
        Reiniciar
      </button>
    </div>
  )
}

export default MockDataNotice
