import { Link } from 'react-router'
import BottomSheet from './BottomSheet'

const NEEDS_PLAN = ['NO_MEMBERSHIP', 'MEMBERSHIP_EXPIRED']

const titles = {
  NO_MEMBERSHIP: 'Necesitas una membresía',
  MEMBERSHIP_EXPIRED: 'Tu membresía venció',
  TOO_LATE: 'Ya no puedes cancelar',
  CLASS_STARTED: 'Esta clase ya comenzó',
  FULL: 'La clase se llenó',
  TIME_CONFLICT: 'Choque de horarios',
  WEEKLY_LIMIT: 'Límite semanal alcanzado',
}

function ReservationSheet({ error, onClose }) {
  const code = error?.code
  const needsPlan = NEEDS_PLAN.includes(code)

  return (
    <BottomSheet open={Boolean(error)} onClose={onClose} title={titles[code] ?? 'No se pudo completar'}>
      <p className="mt-2 text-slate-500">{error?.message}</p>

      <div className="mt-6 space-y-3">
        {needsPlan && (
          <Link
            to="/perfil"
            className="block rounded-full bg-brand-600 px-6 py-4 text-center font-bold text-white transition active:scale-95"
          >
            {code === 'NO_MEMBERSHIP' ? 'Elegir un plan' : 'Renovar membresía'}
          </Link>
        )}
        <button
          type="button"
          onClick={onClose}
          className="w-full rounded-full bg-brand-50 px-6 py-4 font-bold text-brand-700 transition active:scale-95"
        >
          {needsPlan ? 'Ahora no' : 'Entendido'}
        </button>
      </div>
    </BottomSheet>
  )
}

export default ReservationSheet