import { Link } from 'react-router'

function Bienvenida() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-between px-6 py-10">
      <div className="mt-16">
        <span className="inline-block rounded-full bg-accent-400 px-3 py-1 text-xs font-bold">
          Gym App
        </span>
        <h1 className="mt-6 text-4xl leading-tight font-extrabold">
          Entrena, reserva y mide tu progreso
        </h1>
        <p className="mt-4 text-lg text-slate-600">
          Tu gimnasio en un solo lugar: clases, rutinas y membresía.
        </p>
      </div>

      <div className="space-y-3">
        <Link
          to="/login"
          className="block rounded-full bg-brand-600 px-6 py-4 text-center font-bold text-white transition active:scale-95"
        >
          Iniciar sesión
        </Link>

        <Link
          to="/activar-cuenta"
          className="block rounded-full bg-white px-6 py-4 text-center font-bold text-brand-700 ring-1 ring-brand-100 transition active:scale-95"
        >
          Activar mi cuenta
        </Link>
      </div>
    </main>
  )
}

export default Bienvenida
