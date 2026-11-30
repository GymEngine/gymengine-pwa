import { useCallback } from 'react'
import { useSearchParams } from 'react-router'
import { useAuth } from '../../../../hooks/useAuth'
import { useAsync } from '../../../../hooks/useAsync'
import { getProgress } from '../../../../services/progress'
import { formatDate } from '../../../../lib/dates'
import LineChart from '../../../../components/LineChart'
import MeasurementForm from '../../../../components/MeasurementForm'
import Skeleton from '../../../../components/Skeleton'
import ErrorState from '../../../../components/ErrorState'
import EmptyCard from '../../../../components/EmptyCard'

const METRICS = [
  { key: 'peso', label: 'Peso', field: 'weightKg', unit: 'kg' },
  { key: 'grasa', label: 'Grasa corporal', field: 'bodyFatPercent', unit: '%' },
]

function ProgressView({ userId, progress, isRefreshing, reload }) {
  const [searchParams, setSearchParams] = useSearchParams()

  // La métrica viene de la URL (?metrica=grasa): se valida antes de usarla
  const metricParam = searchParams.get('metrica')
  const metric = METRICS.find((item) => item.key === metricParam) ?? METRICS[0]

  function handleSelectMetric(key) {
    const next = new URLSearchParams(searchParams)

    if (key === METRICS[0].key) {
      next.delete('metrica')
    } else {
      next.set('metrica', key)
    }

    setSearchParams(next, { replace: true })
  }

  // Datos derivados: se calculan al dibujar, no se guardan en estado
  const { entries } = progress
  const chartData = entries
    .filter((entry) => entry[metric.field] !== null)
    .map((entry) => ({ date: entry.date, value: entry[metric.field] }))
  const firstValue = chartData[0]?.value
  const lastValue = chartData[chartData.length - 1]?.value
  const change = chartData.length > 1 ? Math.round((lastValue - firstValue) * 10) / 10 : null
  const history = [...entries].reverse()

  return (
    <div className={isRefreshing ? 'opacity-60 transition-opacity' : 'transition-opacity'}>
      <section className="mt-5 rounded-3xl bg-white p-5 ring-1 ring-brand-100">
        <ul className="flex gap-2">
          {METRICS.map((item) => (
            <li key={item.key}>
              <button
                type="button"
                onClick={() => handleSelectMetric(item.key)}
                aria-pressed={metric.key === item.key}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition active:scale-95 ${
                  metric.key === item.key ? 'bg-accent-400 text-slate-900' : 'bg-white text-slate-500 ring-1 ring-brand-100'
                }`}
              >
                {item.label}
              </button>
            </li>
          ))}
        </ul>

        {chartData.length === 0 ? (
          <div className="mt-4">
            <EmptyCard message="Aún no hay medidas de esto. Registra la primera con el formulario." />
          </div>
        ) : (
          <>
            <p className="mt-4 text-3xl font-extrabold">
              {lastValue} <span className="text-base font-semibold text-slate-500">{metric.unit}</span>
            </p>
            <p className="text-sm font-semibold text-slate-500">
              {change === null
                ? 'Registra otra medida para ver tu evolución.'
                : `${change > 0 ? '+' : change < 0 ? '−' : ''}${Math.abs(change)} ${metric.unit} desde el ${formatDate(chartData[0].date)}`}
            </p>
            <div className="mt-3">
              <LineChart data={chartData} unit={metric.unit} />
            </div>
          </>
        )}
      </section>

      <div className="mt-6">
        <MeasurementForm
          userId={userId}
          defaultHeight={progress.lastHeightCm}
          loggedToday={progress.loggedToday}
          onSaved={reload}
        />
      </div>

      {history.length > 0 && (
        <section className="mt-6">
          <h2 className="mb-3 text-lg font-extrabold">Tus registros</h2>
          <ul className="space-y-3">
            {history.map((entry) => (
              <li key={entry.date} className="flex items-center justify-between gap-3 rounded-3xl bg-white p-4 ring-1 ring-brand-100">
                <div>
                  <p className="font-bold">{entry.weightKg} kg</p>
                  <p className="text-sm text-slate-500">{formatDate(entry.date)}</p>
                </div>
                <p className="text-right text-sm font-semibold text-brand-700">
                  IMC {entry.bmi}
                  {entry.bodyFatPercent !== null && (
                    <>
                      <br />
                      Grasa {entry.bodyFatPercent} %
                    </>
                  )}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}

function Progreso() {
  const { user } = useAuth()

  const fetchProgress = useCallback(() => getProgress(user.id), [user.id])
  const { data: progress, error, isLoading, isRefreshing, reload } = useAsync(fetchProgress)

  return (
    <>
      <h1 className="text-2xl font-extrabold">Progreso</h1>

      {isLoading && (
        <div className="mt-5 space-y-3">
          <Skeleton className="h-72 rounded-3xl" />
          <Skeleton className="h-64 rounded-3xl" />
        </div>
      )}

      {!isLoading && error && (
        <div className="mt-5">
          <ErrorState message={error} onRetry={reload} />
        </div>
      )}

      {!isLoading && !error && progress && (
        <ProgressView userId={user.id} progress={progress} isRefreshing={isRefreshing} reload={reload} />
      )}
    </>
  )
}

export default Progreso