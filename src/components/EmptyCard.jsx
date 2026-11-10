import { Link } from 'react-router'

function EmptyCard({ message, actionLabel, to }) {
  return (
    <div className="rounded-3xl border-2 border-dashed border-brand-100 p-5 text-center">
      <p className="text-slate-500">{message}</p>
      {to && (
        <Link to={to} className="mt-3 inline-block text-sm font-bold text-brand-700">
          {actionLabel}
        </Link>
      )}
    </div>
  )
}

export default EmptyCard