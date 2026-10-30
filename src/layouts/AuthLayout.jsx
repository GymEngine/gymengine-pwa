import { Link } from 'react-router'
import { ArrowLeft } from 'lucide-react'

function AuthLayout({ title, subtitle, children, backTo = '/'}) {
  return (
    <main className="mx-auto min-h-dvh max-w-md px-6 py-8">
      <Link
        to={backTo}
        aria-label="Volver a la bienvenida"
        className="inline-flex size-10 items-center justify-center rounded-full bg-white ring-1 ring-brand-100"
      >
        <ArrowLeft size={20} />
      </Link>

      <h1 className="mt-8 text-3xl font-extrabold">{title}</h1>
      <p className="mt-2 text-slate-500">{subtitle}</p>

      <div className="mt-8">{children}</div>
    </main>
  )
}

export default AuthLayout