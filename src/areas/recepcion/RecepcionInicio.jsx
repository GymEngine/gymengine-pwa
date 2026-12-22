import { Search, Ticket, UserPlus } from 'lucide-react'
import { Link } from 'react-router'
import { useAuth } from '../../hooks/useAuth'

const COMING_SOON = ['Caja del día y cierre']

function RecepcionInicio() {
  const { user } = useAuth()

  return (
    <div>
      <h1 className="text-2xl font-extrabold">Hola, {user.firstName}</h1>
      <p className="mt-1 text-slate-500">¿Qué necesitas hacer ahora?</p>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <Link
          to="/recepcion/socios"
          className="flex min-h-24 items-center gap-4 rounded-3xl bg-white p-5 ring-1 ring-brand-100 transition active:scale-[0.98]"
        >
          <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-brand-100 text-brand-700">
            <Search size={24} aria-hidden="true" />
          </span>
          <span>
            <span className="block font-bold">Buscar un socio</span>
            <span className="text-sm text-slate-500">Por nombre, DNI o correo</span>
          </span>
        </Link>

        <Link
          to="/recepcion/socios/nuevo"
          className="flex min-h-24 items-center gap-4 rounded-3xl bg-white p-5 ring-1 ring-brand-100 transition active:scale-[0.98]"
        >
          <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-brand-100 text-brand-700">
            <UserPlus size={24} aria-hidden="true" />
          </span>
          <span>
            <span className="block font-bold">Registrar un socio nuevo</span>
            <span className="text-sm text-slate-500">Con su primer plan, si ya pagó</span>
          </span>
        </Link>

        <Link
          to="/recepcion/pases"
          className="flex min-h-24 items-center gap-4 rounded-3xl bg-white p-5 ring-1 ring-brand-100 transition active:scale-[0.98]"
        >
          <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-brand-100 text-brand-700">
            <Ticket size={24} aria-hidden="true" />
          </span>
          <span>
            <span className="block font-bold">Cobrar un pase diario</span>
            <span className="text-sm text-slate-500">Visitantes de un solo día</span>
          </span>
        </Link>
      </div>

      <h2 className="mt-8 text-sm font-bold tracking-wide text-slate-500 uppercase">Próximamente</h2>
      <ul className="mt-2 space-y-2">
        {COMING_SOON.map((item) => (
          <li key={item} className="rounded-2xl bg-white/60 px-4 py-3 text-sm text-slate-500 ring-1 ring-brand-100">
            {item}
          </li>
        ))}
      </ul>
    </div>
  )
}

export default RecepcionInicio
