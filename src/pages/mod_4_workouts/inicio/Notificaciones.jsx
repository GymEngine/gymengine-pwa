import { useNavigate } from 'react-router'

function Notificaciones() {
  const navigate = useNavigate()

  return (
    <main className="mx-auto min-h-dvh max-w-md px-6 py-10">
      <button
        type="button" onClick={() => navigate(-1)} className="text-sm font-semibold text-brand-700">
        ← Volver
      </button>

      <h1 className="mt-6 text-2xl font-extrabold">Notificaciones</h1>
      <p className="mt-1 text-slate-500">No tienes notificaciones nuevas</p>
    </main>
  )
}

export default Notificaciones