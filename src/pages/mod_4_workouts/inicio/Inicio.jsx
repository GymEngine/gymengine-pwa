import { Link } from 'react-router'
import { Bell, CalendarPlus, Ruler, QrCode } from 'lucide-react'
import { useAuth } from '../../../hooks/useAuth'
import { useHomeData } from '../../../hooks/useHomeData'
import { daysUntil, formatDate, formatLongDate } from '../../../lib/dates'
import MembershipCard from '../../../components/MembershipCard'
import ExpiryNotice from '../../../components/ExpiryNotice'
import NextClassCard from '../../../components/NextClassCard'
import TodayRoutineCard from '../../../components/TodayRoutineCard'
import EmptyCard from '../../../components/EmptyCard'
import ErrorState from '../../../components/ErrorState'
import InicioSkeleton from './InicioSkeleton'

const quickActions = [
  { to: '/clases', label: 'Reservar clase', icon: CalendarPlus },
  { to: '/progreso', label: 'Registrar medidas', icon: Ruler },
  { to: '/qr', label: 'Registrar asistencia', icon: QrCode },

]

function HomeContent({ data }) {
  const { membership, nextClass, todayRoutine } = data
  const daysLeft = membership ? daysUntil(membership.endDate) : null

  return (
    <div className="mt-6 space-y-6">
      <section>
        {membership ? (
          <>
            <MembershipCard
              plan={membership.plan}
              daysLeft={daysLeft}
              endDate={formatDate(membership.endDate)}
            />
            <ExpiryNotice daysLeft={daysLeft} />
          </>
        ) : (
          <EmptyCard
            message="Aún no tienes una membresía activa"
            actionLabel="Elegir un plan"
            to="/perfil"
          />
        )}
      </section>

      <section className="grid grid-cols-2 gap-3">
        {quickActions.map(({ to, label, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            className="flex flex-col items-start gap-2 rounded-2xl bg-accent-400 p-4 font-bold text-slate-900 transition active:scale-95"
          >
            <Icon size={22} />
            {label}
          </Link>
        ))}
      </section>

      <section>
        <h2 className="mb-3 text-lg font-extrabold">Próxima clase</h2>
        {nextClass ? (
          <NextClassCard nextClass={nextClass} />
        ) : (
          <EmptyCard message="No tienes clases reservadas" actionLabel="Reservar una clase" to="/clases" />
        )}
      </section>

      <section>
        <h2 className="mb-3 text-lg font-extrabold">Rutina de hoy</h2>
        {todayRoutine ? (
          <TodayRoutineCard routine={todayRoutine} />
        ) : (
          <EmptyCard message="Hoy no tienes una rutina asignada" />
        )}
      </section>
    </div>
  )
}

function Inicio() {
  const { user } = useAuth()
  const { data, error, isLoading, reload } = useHomeData(user.id)

  const hourNow = new Date().getHours() // obtenemos la hora actual del sistema
  const hello = hourNow < 12 ? 'Buenos días' : hourNow < 18 ? 'Buenas tardes' : 'Buenas noches' // determinamos el saludo según la hora del día

  return (
    <>
      <header className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold">{hello}, {user.firstName} 👋</h1>
          <p className="mt-1 text-slate-500 first-letter:uppercase">{formatLongDate()}</p>
        </div>
        <Link
          to="/notificaciones"
          aria-label="Notificaciones"
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white text-brand-700 ring-1 ring-brand-100 transition active:scale-95">
          <Bell size={22} />
        </Link>
      </header>

      {isLoading && <InicioSkeleton />}
      {!isLoading && error && <ErrorState message={error} onRetry={reload} />}
      {!isLoading && !error && data && <HomeContent data={data} />}
    </>
  )
}

export default Inicio