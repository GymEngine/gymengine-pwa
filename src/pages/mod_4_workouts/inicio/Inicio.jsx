import { Link } from 'react-router'
import { useCallback, useState} from 'react'
import { Bell, CalendarPlus, Ruler, RefreshCw, ArrowDown, QrCode } from 'lucide-react'
import { useAuth } from '../../../hooks/useAuth'
import { useReservations } from '../../../hooks/useReservations'
import { formatLongDate } from '../../../lib/dates'
import MembershipSection from './MembershipSection'
import NextClassSection from './NextClassSection'
import RoutineSection from './RoutineSection'
import { usePullToRefresh } from '../../../hooks/usePullToRefresh' // refrescar las secciones de la página al hacer pull down

const quickActions = [
  { to: '/clases', label: 'Reservar clase', icon: CalendarPlus },
  { to: '/progreso', label: 'Registrar medidas', icon: Ruler },
  { to: '/qr', label: 'Registrar asistencia', icon: QrCode },
]

function Inicio() {
  const { user } = useAuth()
  const { reload: reloadReservations } = useReservations()
  const [refreshKey, setRefreshKey] = useState(0)

  const handleRefresh = useCallback(() => {
    setRefreshKey((key) => key + 1)
    reloadReservations()
  }, [reloadReservations])

  const { distance, isPulling, isReady } = usePullToRefresh(handleRefresh) // hook personalizado para manejar el pull to refresh y actualizar la página al hacer pull down

  const hourNow = new Date().getHours() // obtener la hora actual para mostrar un mensaje de saludo adecuaso
  const helloMessage = hourNow < 12 ? 'Buenos días' : hourNow < 18 ? 'Buenas tardes' : 'Buenas noches'

  return (
    <>
      <div
        aria-hidden="true"
        style={{ height: distance }}
        className={`flex items-end justify-center overflow-hidden text-sm font-semibold text-brand-700 ${
          isPulling ? '' : 'transition-[height] duration-200'
        }`}
      >
        <span className="flex items-center gap-2 pb-2">
          <ArrowDown size={16} className={`transition-transform ${isReady ? 'rotate-180' : ''}`} />
          {isReady ? 'Suelta para actualizar' : 'Desliza para actualizar'}
        </span>
      </div>

      <header className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold">{helloMessage}, {user.firstName} 👋</h1>
          <p className="mt-1 text-slate-500 first-letter:uppercase">{formatLongDate()}</p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleRefresh}
            aria-label="Actualizar"
            className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white text-brand-700 ring-1 ring-brand-100 transition active:scale-95"
          >
            <RefreshCw size={20} />
          </button>
          <Link
            to="/notificaciones"
            aria-label="Notificaciones"
            className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white text-brand-700 ring-1 ring-brand-100 transition active:scale-95"
          >
            <Bell size={22} />
          </Link>
        </div>
      </header>

      <div className="mt-6 space-y-6">
        <section>
          <MembershipSection userId={user.id} refreshKey={refreshKey} />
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

        <NextClassSection />
        <RoutineSection userId={user.id} refreshKey={refreshKey} />
      </div>
    </>
  )
}

export default Inicio