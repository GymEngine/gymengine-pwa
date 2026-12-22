import { LoaderCircle } from 'lucide-react'

// Pantalla completa mientras se descarga el código de una sección (lazy loading)
function PageLoader() {
  return (
    <main className="flex min-h-dvh items-center justify-center">
      <LoaderCircle className="animate-spin text-brand-600" size={36} aria-label="Cargando" />
    </main>
  )
}

export default PageLoader
