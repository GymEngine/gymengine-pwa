import { Link } from 'react-router'

function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center px-6 text-center">
      <p className="text-6xl font-extrabold text-brand-500">404</p>
      <h1 className="mt-2 text-xl font-bold">No encontramos esta página</h1>
      <Link
        to="/inicio"
        className="mt-6 rounded-full bg-brand-600 px-6 py-3 font-bold text-white transition active:scale-95"
      >
        Ir al inicio
      </Link>
    </main>
  )
}

export default NotFound