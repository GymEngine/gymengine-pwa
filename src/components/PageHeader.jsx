import { Link } from 'react-router'
import { ArrowLeft } from 'lucide-react'

// Cabecera de las pantallas internas: botón "volver" + título de la página
function PageHeader({ title, backTo = '/perfil', backLabel = 'Perfil', onBackClick }) {
  return (
    <header className="flex items-center gap-3">
      <Link
        to={backTo}
        onClick={onBackClick}
        aria-label={`Volver a ${backLabel}`}
        className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white text-brand-700 ring-1 ring-brand-100 transition active:scale-95"
      >
        <ArrowLeft size={22} />
      </Link>
      <h1 className="text-2xl font-extrabold">{title}</h1>
    </header>
  )
}

export default PageHeader