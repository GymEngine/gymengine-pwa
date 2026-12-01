import { useCallback, useState } from 'react'
import { useSearchParams } from 'react-router'
import { useAuth } from '../../../../hooks/useAuth'
import { useAsync } from '../../../../hooks/useAsync'
import { getProgress } from '../../../../services/progress'
import { addDays, formatDate } from '../../../../lib/dates'
import LineChart from '../../../../components/LineChart'
import MeasurementForm from '../../../../components/MeasurementForm'
import WeightGoalSheet from '../../../../components/WeightGoalSheet'
import DeleteMeasurementSheet from '../../../../components/DeleteMeasurementSheet'
import Skeleton from '../../../../components/Skeleton'
import ErrorState from '../../../../components/ErrorState'
import EmptyCard from '../../../../components/EmptyCard'

const METRICS = [
  { key: 'peso', label: 'Peso', field: 'weightKg', unit: 'kg' },
  { key: 'grasa', label: 'Grasa corporal', field: 'bodyFatPercent', unit: '%' },
  { key: 'cintura', label: 'Cintura', field: 'waistCm', unit: 'cm' },
]

const RANGES = [
  { key: '30', label: '30 días', days: 30 },
  { key: '90', label: '90 días', days: 90 },
  { key: 'todo', label: 'Todo', days: null },
]
const DEFAULT_RANGE = RANGES[2]

function ProgressView({ userId, progress, isRefreshing, reload }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const [selectedDate, setSelectedDate] = useState(null)
  const [isGoalOpen, setIsGoalOpen] = useState(false)
  const [dateToDelete, setDateToDelete] = useState(null)
  const [formKey, setFormKey] = useState(0)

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

  // El rango también viene de la URL (?rango=30): se valida igual que la métrica
  const rangeParam = searchParams.get('rango')
  const range = RANGES.find((item) => item.key === rangeParam) ?? DEFAULT_RANGE

  function handleSelectRange(key) {
    const next = new URLSearchParams(searchParams)

    if (key === DEFAULT_RANGE.key) {
      next.delete('rango')
    } else {
      next.set('rango', key)
    }

    setSearchParams(next, { replace: true })
  }

  // Datos derivados: se calculan al dibujar, no se guardan en estado
  const { entries } = progress

  // Las fechas 'YYYY-MM-DD' se pueden comparar como texto (orden alfabético = orden cronológico).
  // "Hoy" lo da el servicio (progress.today): aquí no se usa new Date().
  const cutoff = range.days === null ? null : addDays(progress.today, -range.days)
  const entriesInRange = cutoff === null ? entries : entries.filter((entry) => entry.date >= cutoff)

  const metricCount = entries.filter((entry) => entry[metric.field] !== null).length
  const chartData = entriesInRange
    .filter((entry) => entry[metric.field] !== null)
    .map((entry) => ({ date: entry.date, value: entry[metric.field] }))
  // El punto elegido se DERIVA: si cambias de métrica o de rango y esa fecha ya no está en el gráfico, queda null solo
  const selectedPoint = chartData.find((point) => point.date === selectedDate) ?? null
  const firstValue = chartData[0]?.value
  const lastValue = chartData[chartData.length - 1]?.value
  const change = chartData.length > 1 ? Math.round((lastValue - firstValue) * 10) / 10 : null
  const history = [...entries].reverse()
  const todayEntry = entries.find((entry) => entry.date === progress.today) ?? null

  // Al borrar el registro de hoy se reinicia el formulario (cambia su key) para soltar lo que había escrito
  function handleDeleted() {
    reload()
    setFormKey((current) => current + 1)
  }

  const isWeightMetric = metric.key === 'peso'
  const goalWeightKg = progress.goalWeightKg
  const latestWeight = entries.length > 0 ? entries[entries.length - 1].weightKg : null
  const goalDiff =
    goalWeightKg !== null && latestWeight !== null
      ? Math.round((latestWeight - goalWeightKg) * 10) / 10
      : null

  return (
    <div className={isRefreshing ? 'opacity-60 transition-opacity' : 'transition-opacity'}>
      <section className="mt-5 rounded-3xl bg-white p-5 ring-1 ring-brand-100">
        <ul className="flex flex-wrap gap-2">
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

        <ul className="mt-3 flex gap-2" aria-label="Rango del gráfico">
          {RANGES.map((item) => (
            <li key={item.key}>
              <button
                type="button"
                onClick={() => handleSelectRange(item.key)}
                aria-pressed={range.key === item.key}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition active:scale-95 ${
                  range.key === item.key ? 'bg-brand-600 text-white' : 'bg-white text-slate-500 ring-1 ring-brand-100'
                }`}
              >
                {item.label}
              </button>
            </li>
          ))}
        </ul>

        {chartData.length === 0 ? (
          <div className="mt-4">
            <EmptyCard
              message={
                metricCount === 0
                  ? 'Aún no hay medidas de esto. Registra la primera con el formulario.'
                  : 'No hay medidas en este período. Prueba con un rango más amplio.'
              }
            />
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
              <LineChart
                data={chartData}
                unit={metric.unit}
                selectedDate={selectedPoint?.date ?? null}
                onSelect={setSelectedDate}
                goal={isWeightMetric ? goalWeightKg : null}
              />
            </div>
            <p role="status" className="mt-2 text-center text-sm font-semibold text-slate-500">
              {selectedPoint ? (
                <>
                  <span className="text-slate-900">
                    {selectedPoint.value} {metric.unit}
                  </span>{' '}
                  · {formatDate(selectedPoint.date)}
                </>
              ) : (
                'Toca un punto para ver su valor.'
              )}
            </p>
          </>
        )}

        {isWeightMetric && (
          <div
            className={`mt-4 flex items-center justify-between gap-3 rounded-2xl px-4 py-3 text-sm ${
              goalDiff === 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-brand-50 text-brand-700'
            }`}
          >
            <p className="min-w-0 font-semibold">
              {goalWeightKg === null
                ? 'Sin meta de peso definida.'
                : goalDiff === null
                  ? `Meta: ${goalWeightKg} kg · Registra tu peso para ver cuánto te falta.`
                  : goalDiff === 0
                    ? `¡Meta alcanzada! Estás en ${goalWeightKg} kg.`
                    : `Te faltan ${Math.abs(goalDiff)} kg para llegar a ${goalWeightKg} kg.`}
            </p>
            <button
              type="button"
              onClick={() => setIsGoalOpen(true)}
              className="min-h-11 shrink-0 rounded-full bg-white px-4 py-2 text-xs font-bold text-brand-700 ring-1 ring-brand-100 transition active:scale-95"
            >
              {goalWeightKg === null ? 'Definir meta' : 'Editar'}
            </button>
          </div>
        )}
      </section>

      <div className="mt-6">
        <MeasurementForm
          key={formKey}
          userId={userId}
          defaultHeight={progress.lastHeightCm}
          todayEntry={todayEntry}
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
                <div className="text-right">
                  <p className="text-sm font-semibold text-brand-700">
                    IMC {entry.bmi}
                    {entry.bodyFatPercent !== null && (
                      <>
                        <br />
                        Grasa {entry.bodyFatPercent} %
                      </>
                    )}
                    {entry.waistCm !== null && (
                      <>
                        <br />
                        Cintura {entry.waistCm} cm
                      </>
                    )}
                  </p>
                  {entry.date === progress.today && (
                    <button
                      type="button"
                      onClick={() => setDateToDelete(entry.date)}
                      aria-label="Eliminar el registro de hoy"
                      className="mt-2 min-h-11 rounded-full px-4 text-sm font-bold text-red-600 ring-1 ring-red-100 transition active:scale-95"
                    >
                      Eliminar
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <DeleteMeasurementSheet
        date={dateToDelete}
        userId={userId}
        onClose={() => setDateToDelete(null)}
        onDeleted={handleDeleted}
      />

      <WeightGoalSheet
        open={isGoalOpen}
        onClose={() => setIsGoalOpen(false)}
        userId={userId}
        currentGoal={goalWeightKg}
        onSaved={reload}
      />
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