import { useEffect, useState } from 'react'
import { LoaderCircle } from 'lucide-react'

// Pantalla completa mientras se comprueba la sesión con el servidor
function SessionLoader() {
  const [isSlow, setIsSlow] = useState(false)

  // Pasados 4 s avisamos que el servidor puede estar "despertando" (plan gratis de Render)
  useEffect(() => {
    const timer = setTimeout(() => setIsSlow(true), 4000)
    return () => clearTimeout(timer)
  }, [])

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-3 px-6 text-center">
      <LoaderCircle className="animate-spin text-brand-600" size={36} aria-hidden="true" />
      <p role="status" className="font-semibold text-slate-700">
        Verificando tu sesión…
      </p>
      {isSlow && (
        <p className="text-sm text-slate-500">El servidor está despertando; puede tardar unos segundos.</p>
      )}
    </main>
  )
}

export default SessionLoader
