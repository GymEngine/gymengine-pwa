import { Link } from 'react-router'
import { CalendarDays } from 'lucide-react'
import { formatDayAndTime } from '../lib/dates'

function NextClassCard({ nextClass }) {
  return (
    <Link to={`/clases/${nextClass.id}`} className="flex items-center gap-4 rounded-3xl bg-white p-4 ring-1 ring-brand-100 transition active:scale-[0.98]">
        
      <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-brand-100 text-brand-700">
        <CalendarDays size={24} />
      </div>
      <div className="min-w-0">
        <p className="truncate font-bold">{nextClass.name}</p>
        <p className="truncate text-sm text-slate-500">con {nextClass.instructor}</p>
        <p className="text-sm font-semibold text-brand-700 first-letter:uppercase">
          {formatDayAndTime(nextClass.startsAt)}
        </p>
      </div>
    </Link>
  )
}

export default NextClassCard