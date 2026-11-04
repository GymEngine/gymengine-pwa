import { Link } from 'react-router'
import { LogOut } from 'lucide-react'
import { useAuth } from '../../../../hooks/useAuth'

function Perfil() {
  const { user, logout } = useAuth()

  return (
    <>
      <h1 className="text-2xl font-extrabold">Mi perfil</h1>

      <div className="mt-6 flex items-center gap-4 rounded-3xl bg-white p-5 ring-1 ring-brand-100">
        <div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xl font-extrabold text-brand-700">
          {user.firstName.charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0">
          <p className="truncate text-lg font-bold">{user.firstName}</p>
          <p className="truncate text-sm text-slate-500">{user.email}</p>
        </div>
      </div>

      <Link
        to="/perfil/editar"
        className="mt-4 block rounded-full bg-brand-600 px-6 py-4 text-center font-bold text-white transition active:scale-95"
      >
        Editar perfil
      </Link>

      <button
        type="button"
        onClick={logout}
        className="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-white px-6 py-4 font-bold text-red-600 ring-1 ring-red-100 transition active:scale-95"
      >
        <LogOut size={20} />
        Cerrar sesión
      </button>
    </>
  )
}

export default Perfil