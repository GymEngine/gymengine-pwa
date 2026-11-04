import MembershipCard from '../../../components/MembershipCard'
import { Link } from 'react-router'
import { useAuth } from '../../../hooks/useAuth'

function Inicio() {
  const { user } = useAuth()

  return (
    <main className="mx-auto min-h-dvh max-w-md px-4 py-8">
      <h1 className="text-2xl font-extrabold">Hola, {user.firstName} 👋</h1>
      <p className="mt-1 text-slate-500">Así se ve tu membresía hoy</p>

      <div className="mt-6 space-y-4">
        <MembershipCard plan="Plan Mensual" daysLeft={21} endDate="2 nov 2026" />
        <MembershipCard plan="Plan Trimestral" daysLeft={5} endDate="17 oct 2026" />
        <MembershipCard plan="Plan Anual" daysLeft={-3} endDate="9 oct 2026" />
        <MembershipCard plan="Pase diario" daysLeft={1} endDate="9 oct 2026" />
        <MembershipCard plan="Pase diario" daysLeft={0} endDate="9 oct 2026" />
      </div>

      <Link to="/Clases" className='mt-6 inline-block rounded-full bg-accent-400 px-5 py-3 text-sm font-bold text-slate-900 transition active:scale-95'>
      Reservar una clase
      </Link>

      <Link to="/notificaciones" className="mt-6 inline-block rounded-full bg-accent-400 px-5 py-3 text-sm font-bold text-slate-900 transition active:scale-95">
        Ver notificaciones
      </Link>
    </main>
  )
}

export default Inicio