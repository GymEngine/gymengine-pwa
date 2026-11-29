import { Link } from 'react-router'
import { formatTime } from '../lib/dates'
import AvailabilityBadge from './AvailabilityBadge'

function ClassCard({ session }) {
  return (
    <Link
      to={`/clases/${session.id}`}
      className={`flex items-center gap-4 rounded-3xl bg-white p-4 ring-1 ring-brand-100 transition active:scale-[0.98] ${session.hasStarted ? 'opacity-60' : ''}`}
    >
      <p className="w-14 shrink-0 text-lg font-extrabold text-brand-700">{formatTime(session.startsAt)}</p>
      <div className="min-w-0 flex-1">
        <p className="truncate font-bold">{session.name}</p>
        <p className="truncate text-sm text-slate-500">con {session.instructor}</p>
      </div>
      <AvailabilityBadge
        status={session.status}
        isFull={session.isFull}
        spotsLeft={session.spotsLeft}
        hasStarted={session.hasStarted}
      />
    </Link>
  )
}

export default ClassCard