import { useCallback } from 'react'
import { Link, useParams } from 'react-router'
import { useAuth } from '../../../../hooks/useAuth'
import { useAsync } from '../../../../hooks/useAsync'
import { getPayment } from '../../../../services/gym'
import { formatMoney, methodShortLabel } from '../../../../lib/billing'
import { formatDate } from '../../../../lib/dates'
import PageHeader from '../../../../components/PageHeader'
import Skeleton from '../../../../components/Skeleton'
import ErrorState from '../../../../components/ErrorState'

function PagoDetalle() {
  const { pagoId } = useParams()
  const { user } = useAuth()

  // pagoId viene de la URL y NO es confiable: el servicio valida que exista y pertenezca al usuario
  const fetchPayment = useCallback(() => getPayment(user.id, pagoId), [user.id, pagoId])
  const { data: payment, error, errorCode, isLoading, isRefreshing, reload } = useAsync(fetchPayment)

  return (
    <>
      <PageHeader title="Comprobante" backTo="/perfil/pagos" backLabel="Historial de pagos" />

      <div className="mt-5">
        {isLoading && <Skeleton className="h-72 rounded-3xl" />}

        {!isLoading && error && (
          <>
            <ErrorState message={error} onRetry={errorCode === 'NOT_FOUND' ? undefined : reload} />
            {errorCode === 'NOT_FOUND' && (
              <Link to="/perfil/pagos" className="mt-4 block text-center font-bold text-brand-700">
                Ver mi historial de pagos
              </Link>
            )}
          </>
        )}

        {!isLoading && !error && payment && (
          <article
            className={`rounded-3xl bg-white p-5 ring-1 ring-brand-100 ${
              isRefreshing ? 'opacity-60 transition-opacity' : 'transition-opacity'
            }`}
          >
            <p className="text-sm font-semibold text-slate-500">{payment.planName}</p>
            <p className="mt-1 text-3xl font-extrabold">{formatMoney(payment.amountCents)}</p>
            <span className="mt-2 inline-block rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
              Pagado
            </span>

            <dl className="mt-5 divide-y divide-brand-100 text-sm">
              <div className="flex justify-between gap-3 py-3">
                <dt className="text-slate-500">Fecha</dt>
                <dd className="font-semibold">{formatDate(payment.date)}</dd>
              </div>
              <div className="flex justify-between gap-3 py-3">
                <dt className="text-slate-500">Método</dt>
                <dd className="font-semibold">{methodShortLabel(payment.method)}</dd>
              </div>
              <div className="flex justify-between gap-3 py-3">
                <dt className="text-slate-500">N.º de comprobante</dt>
                <dd className="font-semibold">{payment.id}</dd>
              </div>
            </dl>

            <p className="mt-4 text-xs text-slate-500">Pago de prueba: no se realizó ningún cobro real.</p>
          </article>
        )}
      </div>
    </>
  )
}

export default PagoDetalle
