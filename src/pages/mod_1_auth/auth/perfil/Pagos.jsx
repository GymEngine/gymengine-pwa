import { useCallback } from 'react'
import { Link, useSearchParams } from 'react-router'
import { ChevronRight } from 'lucide-react'
import { useAuth } from '../../../../hooks/useAuth'
import { useAsync } from '../../../../hooks/useAsync'
import { getPayments } from '../../../../services/gym'
import { PAYMENT_METHODS, formatMoney, methodShortLabel } from '../../../../lib/billing'
import { formatDate } from '../../../../lib/dates'
import PageHeader from '../../../../components/PageHeader'
import Skeleton from '../../../../components/Skeleton'
import ErrorState from '../../../../components/ErrorState'
import EmptyCard from '../../../../components/EmptyCard'

const FILTERS = [
  { id: 'todos', label: 'Todos' },
  ...PAYMENT_METHODS.map((m) => ({ id: m.id, label: m.short })),
]

function Pagos() {
  const { user } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()

  const fetchPayments = useCallback(() => getPayments(user.id), [user.id])
  const { data: payments, error, isLoading, isRefreshing, reload } = useAsync(fetchPayments)

  // El valor viene de la URL y no es confiable: si no está en la lista oficial, cae a "Todos"
  const filter = FILTERS.find((item) => item.id === searchParams.get('metodo')) ?? FILTERS[0]

  function handleSelectFilter(id) {
    const next = new URLSearchParams(searchParams)
    if (id === 'todos') {
      next.delete('metodo')
    } else {
      next.set('metodo', id)
    }
    setSearchParams(next, { replace: true })
  }

  // Filtrado derivado de los datos ya cargados (no guarda copia en estado ni vuelve a pedir al servicio)
  const visiblePayments = payments
    ? payments.filter((p) => filter.id === 'todos' || p.method === filter.id)
    : []

  return (
    <>
      <PageHeader title="Historial de pagos" />

      <div className="mt-5">
        {isLoading && (
          <div className="space-y-3">
            <Skeleton className="h-20 rounded-3xl" />
            <Skeleton className="h-20 rounded-3xl" />
            <Skeleton className="h-20 rounded-3xl" />
          </div>
        )}

        {!isLoading && error && <ErrorState message={error} onRetry={reload} />}

        {!isLoading && !error && payments && payments.length === 0 && (
          <EmptyCard message="Aún no tienes pagos registrados." actionLabel="Elegir un plan" to="/perfil/membresia" />
        )}

        {!isLoading && !error && payments && payments.length > 0 && (
          <>
            <ul aria-label="Filtrar por método de pago" className="mb-4 flex flex-wrap gap-2">
              {FILTERS.map((item) => {
                const isSelected = filter.id === item.id
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => handleSelectFilter(item.id)}
                      aria-pressed={isSelected}
                      className={`min-h-11 rounded-full px-4 py-2 text-sm font-semibold transition active:scale-95 ${
                        isSelected ? 'bg-brand-600 text-white' : 'bg-white text-slate-500 ring-1 ring-brand-100'
                      }`}
                    >
                      {item.label}
                    </button>
                  </li>
                )
              })}
            </ul>

            {visiblePayments.length === 0 ? (
              <EmptyCard message={`No tienes pagos con ${filter.label}.`} />
            ) : (
              <ul className={`space-y-3 ${isRefreshing ? 'opacity-60 transition-opacity' : 'transition-opacity'}`}>
                {visiblePayments.map((payment) => (
                  <li key={payment.id}>
                    <Link
                      to={`/perfil/pagos/${payment.id}`}
                      className="flex items-center justify-between gap-3 rounded-3xl bg-white p-4 ring-1 ring-brand-100 transition active:scale-[0.98]"
                    >
                      <div>
                        <p className="font-bold">{payment.planName}</p>
                        <p className="text-sm text-slate-500">
                          {formatDate(payment.date)} · {methodShortLabel(payment.method)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="text-right">
                          <p className="font-extrabold">{formatMoney(payment.amountCents)}</p>
                          <span className="mt-1 inline-block rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                            Pagado
                          </span>
                        </div>
                        <ChevronRight size={20} className="shrink-0 text-slate-400" aria-hidden="true" />
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </>
  )
}

export default Pagos
