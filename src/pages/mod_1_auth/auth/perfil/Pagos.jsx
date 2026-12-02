import { useCallback } from 'react'
import { useAuth } from '../../../../hooks/useAuth'
import { useAsync } from '../../../../hooks/useAsync'
import { getPayments } from '../../../../services/gym'
import { formatMoney, methodShortLabel } from '../../../../lib/billing'
import { formatDate } from '../../../../lib/dates'
import PageHeader from '../../../../components/PageHeader'
import Skeleton from '../../../../components/Skeleton'
import ErrorState from '../../../../components/ErrorState'
import EmptyCard from '../../../../components/EmptyCard'

function Pagos() {
  const { user } = useAuth()

  const fetchPayments = useCallback(() => getPayments(user.id), [user.id])
  const { data: payments, error, isLoading, isRefreshing, reload } = useAsync(fetchPayments)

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
          <ul className={`space-y-3 ${isRefreshing ? 'opacity-60 transition-opacity' : 'transition-opacity'}`}>
            {payments.map((payment) => (
              <li
                key={payment.id}
                className="flex items-center justify-between gap-3 rounded-3xl bg-white p-4 ring-1 ring-brand-100"
              >
                <div>
                  <p className="font-bold">{payment.planName}</p>
                  <p className="text-sm text-slate-500">
                    {formatDate(payment.date)} · {methodShortLabel(payment.method)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-extrabold">{formatMoney(payment.amountCents)}</p>
                  <span className="mt-1 inline-block rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                    Pagado
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  )
}

export default Pagos