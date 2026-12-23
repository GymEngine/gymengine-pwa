import { Banknote, CircleCheck, LoaderCircle, Lock, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import ErrorState from '../../components/ErrorState'
import { formatDate } from '../../lib/dates'
import { getCashSummary, listCashClosings } from '../../services/reception'
import CloseCashDialog from './CloseCashDialog'
import { paymentMethodLabel } from './constants'
import { describeDifference, formatMoney } from './format'

function StatCard({ label, value, hint, featured = false }) {
  return (
    <div className={`rounded-3xl bg-white p-5 ring-1 ring-brand-100 ${featured ? 'col-span-2 lg:col-span-1' : ''}`}>
      <p className="text-sm font-semibold text-slate-500">{label}</p>
      <p className={`mt-1 font-extrabold ${featured ? 'text-3xl' : 'text-2xl'}`}>{value}</p>
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </div>
  )
}

function plural(count, singular, pluralText) {
  return `${count} ${count === 1 ? singular : pluralText}`
}

function Caja() {
  const [isClosing, setIsClosing] = useState(false)
  const [notice, setNotice] = useState('')
  const [retryKey, setRetryKey] = useState(0)
  const [result, setResult] = useState({ key: null, summary: null, closings: [], error: '' })
  const isLoading = result.key !== retryKey

  useEffect(() => {
    let ignore = false

    // Las dos consultas salen a la vez: no hace falta esperar una para pedir la otra
    Promise.all([getCashSummary(), listCashClosings()])
      .then(([summary, closings]) => {
        if (!ignore) setResult({ key: retryKey, summary, closings, error: '' })
      })
      .catch((error) => {
        if (!ignore) setResult({ key: retryKey, summary: null, closings: [], error: error.message })
      })

    return () => {
      ignore = true
    }
  }, [retryKey])

  function handleClosed(message) {
    setIsClosing(false)
    setNotice(message)
    setRetryKey((current) => current + 1)
  }

  const { summary, closings } = result
  const todayClosing = summary ? closings.find((closing) => closing.date === summary.date) : null
  const previousClosings = summary ? closings.filter((closing) => closing.date !== summary.date) : closings
  const hasPayments = summary && summary.membershipCount + summary.dayPassCount > 0

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="text-2xl font-extrabold">Caja del día</h1>
      <p className="mt-1 text-slate-500">{summary ? formatDate(summary.date) : 'Cobros de hoy y cierre de caja.'}</p>

      {notice && (
        <div role="status" className="mt-4 flex items-start gap-3 rounded-2xl bg-emerald-50 p-4 text-emerald-900 ring-1 ring-emerald-200">
          <CircleCheck size={22} className="mt-0.5 shrink-0" aria-hidden="true" />
          <p className="flex-1 font-semibold">{notice}</p>
          <button type="button" onClick={() => setNotice('')} aria-label="Cerrar aviso" className="-m-2 flex size-10 items-center justify-center">
            <X size={18} aria-hidden="true" />
          </button>
        </div>
      )}

      {result.error && !isLoading && (
        <div className="mt-6">
          <ErrorState message={result.error} onRetry={() => setRetryKey((current) => current + 1)} />
        </div>
      )}

      {isLoading && !summary && (
        <p role="status" className="mt-10 flex items-center justify-center gap-2 text-slate-500">
          <LoaderCircle size={20} className="animate-spin" aria-hidden="true" />
          Cargando…
        </p>
      )}

      {summary && (
        <div className={`transition ${isLoading ? 'opacity-50' : ''}`}>
          <section aria-label="Resumen del día" className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-3">
            <StatCard
              featured
              label="Efectivo esperado"
              value={formatMoney(summary.expectedCash)}
              hint="Lo que debería haber en la caja"
            />
            <StatCard label="Pagos digitales" value={formatMoney(summary.digitalTotal)} hint="Yape, Plin, tarjeta…" />
            <StatCard
              label="Total del día"
              value={formatMoney(summary.grandTotal)}
              hint={`${plural(summary.membershipCount, 'membresía', 'membresías')} · ${plural(summary.dayPassCount, 'pase', 'pases')}`}
            />
          </section>

          <section aria-labelledby="breakdown-title" className="mt-6">
            <h2 id="breakdown-title" className="text-lg font-extrabold">
              Por método de pago
            </h2>
            {hasPayments ? (
              <ul className="mt-3 divide-y divide-brand-100 rounded-3xl bg-white ring-1 ring-brand-100">
                {summary.breakdown.map((item) => (
                  <li key={item.method} className="flex items-center justify-between gap-3 px-5 py-4">
                    <div>
                      <p className="font-bold">{paymentMethodLabel(item.method)}</p>
                      <p className="text-xs text-slate-500">{plural(item.count, 'cobro', 'cobros')}</p>
                    </div>
                    <p className="font-bold">{formatMoney(item.total)}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mt-3 rounded-3xl bg-white p-6 text-center ring-1 ring-brand-100">
                <Banknote size={28} className="mx-auto text-slate-400" aria-hidden="true" />
                <p className="mt-2 font-bold">Aún no hay cobros hoy</p>
              </div>
            )}
          </section>

          <section aria-label="Cierre de caja" className="mt-6">
            {summary.isClosed ? (
              <div className="rounded-3xl bg-white p-5 ring-1 ring-brand-100">
                <p className="flex items-center gap-2 font-extrabold">
                  <Lock size={20} aria-hidden="true" />
                  Caja cerrada
                </p>
                {todayClosing && (
                  <p className="mt-2 text-sm text-slate-600">
                    Contaste {formatMoney(todayClosing.countedCash)} ·{' '}
                    <span className={`rounded-full px-2 py-0.5 font-bold ${describeDifference(todayClosing.difference).className}`}>
                      {describeDifference(todayClosing.difference).label}
                    </span>
                  </p>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setIsClosing(true)}
                className="flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-brand-600 px-6 font-bold text-white transition active:scale-95 lg:w-auto"
              >
                <Lock size={20} aria-hidden="true" />
                Cerrar caja del día
              </button>
            )}
          </section>

          <section aria-labelledby="history-title" className="mt-8">
            <h2 id="history-title" className="text-lg font-extrabold">
              Cierres anteriores
            </h2>
            {previousClosings.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">Todavía no hay cierres anteriores.</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {previousClosings.map((closing) => {
                  const difference = describeDifference(closing.difference)
                  return (
                    <li key={closing.id} className="rounded-2xl bg-white p-4 ring-1 ring-brand-100">
                      <div className="flex items-center justify-between gap-3">
                        <p className="font-bold">{formatDate(closing.date)}</p>
                        <span className={`rounded-full px-3 py-1 text-xs font-bold ${difference.className}`}>{difference.label}</span>
                      </div>
                      <p className="mt-1 text-sm text-slate-600">
                        Esperado {formatMoney(closing.expectedCash)} · Contado {formatMoney(closing.countedCash)} · Digital{' '}
                        {formatMoney(closing.digitalTotal)}
                      </p>
                      {closing.note && <p className="mt-1 text-sm text-slate-500">“{closing.note}”</p>}
                    </li>
                  )
                })}
              </ul>
            )}
          </section>
        </div>
      )}

      {isClosing && summary && <CloseCashDialog summary={summary} onClose={() => setIsClosing(false)} onDone={handleClosed} />}
    </div>
  )
}

export default Caja
