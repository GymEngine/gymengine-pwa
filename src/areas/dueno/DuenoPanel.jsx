import { ArrowRight, LoaderCircle } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import ErrorState from '../../components/ErrorState'
import StatCard from '../../components/StatCard'
import { useAuth } from '../../hooks/useAuth'
import { formatLongDate } from '../../lib/dates'
import { formatMoney } from '../../lib/money'
import { areasForRole } from '../../lib/roles'
import { plural } from '../../lib/text'
import { getCashSummary } from '../../services/reception'
import { getDashboard } from '../../services/owner'

// Cuánto es `part` de `whole`, en porcentaje entero (0 si no hay nada que repartir)
function percent(part, whole) {
  return whole > 0 ? Math.round((part / whole) * 100) : 0
}

function DuenoPanel() {
  const { user } = useAuth()
  const [retryKey, setRetryKey] = useState(0)
  const [result, setResult] = useState({ key: null, dashboard: null, today: null, dashboardError: '', todayError: '' })
  const isLoading = result.key !== retryKey

  useEffect(() => {
    let ignore = false

    // allSettled espera a las DOS peticiones y nunca falla: cada una trae su propio resultado.
    // Así, si solo falla "Hoy", el resumen del mes igual se muestra.
    Promise.allSettled([getDashboard(), getCashSummary()]).then(([dashboard, today]) => {
      if (ignore) return
      setResult({
        key: retryKey,
        dashboard: dashboard.status === 'fulfilled' ? dashboard.value : null,
        today: today.status === 'fulfilled' ? today.value : null,
        dashboardError: dashboard.status === 'rejected' ? dashboard.reason.message : '',
        todayError: today.status === 'rejected' ? today.reason.message : '',
      })
    })

    return () => {
      ignore = true
    }
  }, [retryKey])

  const { dashboard, today } = result
  const retry = () => setRetryKey((current) => current + 1)
  const otherAreas = areasForRole(user.role).filter((area) => area.path !== '/dueno')
  const membershipsShare = dashboard ? percent(dashboard.membershipsIncome, dashboard.totalIncome) : 0

  return (
    <div>
      <h1 className="text-2xl font-extrabold">Hola, {user.firstName}</h1>
      <p className="mt-1 text-slate-500 first-letter:uppercase">{formatLongDate()}</p>

      {isLoading && (
        <p role="status" className="mt-10 flex items-center justify-center gap-2 text-slate-500">
          <LoaderCircle size={20} className="animate-spin" aria-hidden="true" />
          Cargando…
        </p>
      )}

      {!isLoading && (
        <div className="mt-6 space-y-8">
          <section aria-labelledby="month-title">
            <h2 id="month-title" className="text-lg font-extrabold">
              Este mes
            </h2>
            {result.dashboardError && (
              <div className="mt-3">
                <ErrorState message={result.dashboardError} onRetry={retry} />
              </div>
            )}
            {dashboard && (
              <>
                <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
                  <StatCard label="Socios vigentes" value={dashboard.activeMembers} hint="con membresía al día" />
                  <StatCard label="Ingresos del mes" value={formatMoney(dashboard.totalIncome)} hint="membresías + pases" featured />
                  <StatCard label="Membresías" value={formatMoney(dashboard.membershipsIncome)} hint={`${membershipsShare}% de los ingresos`} />
                  <StatCard
                    label="Pases diarios"
                    value={formatMoney(dashboard.dayPassesIncome)}
                    hint={`${dashboard.totalIncome > 0 ? 100 - membershipsShare : 0}% de los ingresos`}
                  />
                </div>
                {/* Barra de reparto: el ancho de cada tramo es su porcentaje */}
                <div
                  role="img"
                  aria-label={`De los ingresos del mes, ${membershipsShare}% son membresías`}
                  className="mt-4 flex h-3 overflow-hidden rounded-full bg-brand-100"
                >
                  <div className="bg-brand-600" style={{ width: `${membershipsShare}%` }} />
                  <div className="bg-amber-400" style={{ width: `${dashboard.totalIncome > 0 ? 100 - membershipsShare : 0}%` }} />
                </div>
                <p className="mt-2 flex gap-4 text-xs text-slate-500">
                  <span className="flex items-center gap-1.5">
                    <span className="size-2.5 rounded-full bg-brand-600" aria-hidden="true" />
                    Membresías
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="size-2.5 rounded-full bg-amber-400" aria-hidden="true" />
                    Pases diarios
                  </span>
                </p>
              </>
            )}
          </section>

          <section aria-labelledby="today-title">
            <h2 id="today-title" className="text-lg font-extrabold">
              Hoy
            </h2>
            {result.todayError && (
              <div className="mt-3">
                <ErrorState message={result.todayError} onRetry={retry} />
              </div>
            )}
            {today && (
              <div className="mt-3 rounded-3xl bg-white p-5 ring-1 ring-brand-100">
                <p className="text-sm font-semibold text-slate-500">Cobrado hoy</p>
                <p className="mt-1 text-3xl font-extrabold">{formatMoney(today.grandTotal)}</p>
                <p className="mt-1 text-sm text-slate-600">
                  {plural(today.membershipCount, 'membresía', 'membresías')} · {plural(today.dayPassCount, 'pase', 'pases')}
                </p>
                <span
                  className={`mt-3 inline-block rounded-full px-3 py-1 text-xs font-bold ${today.isClosed ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-900'}`}
                >
                  {today.isClosed ? 'Caja cerrada' : 'Caja sin cerrar'}
                </span>
                <Link to="/dueno/ingresos" className="mt-4 flex min-h-11 items-center gap-1.5 text-sm font-bold text-brand-700">
                  Ver ingresos y cierres de caja
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>
            )}
          </section>

          {otherAreas.length > 0 && (
            <section aria-labelledby="areas-title">
              <h2 id="areas-title" className="text-lg font-extrabold">
                Otras áreas
              </h2>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {otherAreas.map((area) => (
                  <Link
                    key={area.path}
                    to={area.path}
                    className="flex min-h-14 items-center justify-between rounded-3xl bg-white px-5 font-bold ring-1 ring-brand-100 transition active:scale-[0.98]"
                  >
                    Ir a {area.label}
                    <ArrowRight size={18} className="text-slate-400" aria-hidden="true" />
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  )
}

export default DuenoPanel
