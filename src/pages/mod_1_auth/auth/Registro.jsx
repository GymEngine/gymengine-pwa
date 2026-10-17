import { Link } from 'react-router'

function Registro() {
  return (
    <main className="mx-auto min-h-dvh max-w-md px-6 py-10">
      <h1 className="text-3xl font-extrabold">Inicia sesión</h1>
      <p className="mt-2 text-slate-500">
        El formulario real lo haremos en la próxima lección.
      </p>

      <Link
        to="/inicio"
        className="mt-8 block rounded-full bg-brand-600 px-6 py-4 text-center font-bold text-white transition active:scale-95"
      >
        Entrar (simulado)
      </Link>
      <Link to="/" className="mt-4 block text-center text-sm font-semibold text-brand-700">
        Volver
      </Link>
    </main>
  )
}

export default Registro