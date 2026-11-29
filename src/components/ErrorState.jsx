import { RefreshCw, TriangleAlert } from 'lucide-react'

function ErrorState({ message, onRetry }) {
  return (
    <div role="alert" className="rounded-3xl bg-red-50 p-5 text-center">
      <TriangleAlert className="mx-auto text-red-600" size={32} />
      <p className="mt-3 font-semibold text-red-700">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex items-center gap-2 rounded-full bg-red-600 px-5 py-3 text-sm font-bold text-white transition active:scale-95"
        >
          <RefreshCw size={16} />
          Reintentar
        </button>
      )}
    </div>
  )
}

export default ErrorState