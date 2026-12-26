import { LoaderCircle } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import ErrorState from '../../components/ErrorState'
import FormField from '../../components/FormField'
import StatCard from '../../components/StatCard'
import { daysBetween, formatDate, toISODate } from '../../lib/dates'
import { formatMoney } from '../../lib/money'
import { plural } from '../../lib/text'
import { validateIncomeRange } from '../../lib/validators'
import { getIncome } from '../../services/owner'
import ClosingsSection from './ClosingsSection'
import DailyBars from './DailyBars'
import MethodBreakdown from './MethodBreakdown'
import { MAX_RANGE_DAYS, periodPresets } from './periods'

// Evita que una fecha manipulada en la URL (?desde=hola o ?desde=2026-99-99) rompa formatDate
function safeFormatDate(text) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return text
  const [year, month, day] = text.split('-').map(Number)
  return toISODate(new Date(year, month - 1, day)) === text ? formatDate(text) : text
}

function DuenoIngresos() {
  const [searchParams, setSearchParams] = useSearchParams()
  const presets = periodPresets()

  // El período vive en la dirección (?desde=...&hasta=...): se puede recargar, compartir o volver atrás sin perderlo.
  // Sin parámetros, se usa "Este mes".
  const from = searchParams.get('desde') ?? presets[0].from
  const to = searchParams.get('hasta') ?? presets[0].to
  const activeKey = presets.find((preset) => preset.from === from && preset.to === to)?.key ?? 'custom'

  const [isCustomOpen, setIsCustomOpen] = useState(false)
  const [draft, setDraft] = useState(null) // null = el formulario muestra el período actual
  const [draftErrors, setDraftErrors] = useState({})
  const [retryKey, setRetryKey] = useState(0)
  const [result, setResult] = useState({ key: null, income: null, error: '' })

  const requestKey = `${from}|${to}|${retryKey}`
  const isLoading = result.key !== requestKey

  useEffect(() => {
    let ignore = false

    getIncome({ from, to })
      .then((income) => {
        if (!ignore) setResult({ key: requestKey, income, error: '' })
      })
      .catch((error) => {
        // La API también valida el rango (por si alguien escribe fechas raras en la dirección)
        const detail = error.code === 'INVALID_DATA' ? Object.values(error.fields)[0] : ''
        if (!ignore) setResult({ key: requestKey, income: null, error: detail || error.message })
      })

    return () => {
      ignore = true
    }
  }, [from, to, requestKey])

  function choosePeriod(period) {
    setSearchParams({ desde: period.from, hasta: period.to })
    setIsCustomOpen(false)
    setDraft(null)
    setDraftErrors({})
  }

  const form = draft ?? { from, to }
  const showCustom = isCustomOpen || activeKey === 'custom'

  function handleDraftChange(event) {
    setDraft({ ...form, [event.target.name]: event.target.value })
    setDraftErrors({ ...draftErrors, [event.target.name]: undefined })
  }

  function handleCustomSubmit(event) {
    event.preventDefault()
    const errors = validateIncomeRange(form, MAX_RANGE_DAYS)
    setDraftErrors(errors)
    if (Object.keys(errors).length > 0) return
    setSearchParams({ desde: form.from, hasta: form.to })
    setDraft(null)
  }

  const income = result.income
  const dayCount = income ? daysBetween(income.from, income.to) + 1 : 0

  return (
    <div>
      <h1 className="text-2xl font-extrabold">Ingresos</h1>
      <p className="mt-1 text-slate-500">
        {safeFormatDate(from)} – {safeFormatDate(to)}
      </p>

      <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
        {presets.map((preset) => (
          <button
            key={preset.key}
            type="button"
            onClick={() => choosePeriod(preset)}
            aria-pressed={activeKey === preset.key}
            className={`min-h-10 shrink-0 rounded-full px-4 text-sm font-bold ring-1 transition active:scale-95 ${
              activeKey === preset.key ? 'bg-brand-600 text-white ring-brand-600' : 'bg-white text-slate-600 ring-brand-100'
            }`}
          >
            {preset.label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setIsCustomOpen(true)}
          aria-pressed={activeKey === 'custom'}
          className={`min-h-10 shrink-0 rounded-full px-4 text-sm font-bold ring-1 transition active:scale-95 ${
            activeKey === 'custom' ? 'bg-brand-600 text-white ring-brand-600' : 'bg-white text-slate-600 ring-brand-100'
          }`}
        >
          Personalizado
        </button>
      </div>

      {showCustom && (
        <form onSubmit={handleCustomSubmit} noValidate className="mt-3 rounded-3xl bg-white p-4 ring-1 ring-brand-100">
          <div className="grid gap-3 sm:grid-cols-2">
            <FormField label="Desde" name="from" type="date" value={form.from} onChange={handleDraftChange} error={draftErrors.from} />
            <FormField label="Hasta" name="to" type="date" value={form.to} onChange={handleDraftChange} error={draftErrors.to} />
          </div>
          <p className="mt-2 text-xs text-slate-500">Máximo {MAX_RANGE_DAYS} días.</p>
          <button type="submit" className="mt-3 min-h-11 rounded-full bg-brand-600 px-6 text-sm font-bold text-white transition active:scale-95">
            Ver ingresos
          </button>
        </form>
      )}

      <div className="mt-6" aria-live="polite">
        {isLoading && !income && (
          <p role="status" className="flex items-center justify-center gap-2 py-10 text-slate-500">
            <LoaderCircle size={20} className="animate-spin" aria-hidden="true" />
            Cargando…
          </p>
        )}

        {result.error && !isLoading && (
          <div>
            <ErrorState message={result.error} onRetry={() => setRetryKey((current) => current + 1)} />
            <button type="button" onClick={() => choosePeriod(presets[0])} className="mx-auto mt-3 block min-h-11 text-sm font-bold text-brand-700">
              Ver este mes
            </button>
          </div>
        )}

        {income && !result.error && (
          <div className={`space-y-8 transition ${isLoading ? 'opacity-50' : ''}`}>
            <section aria-labelledby="summary-title">
              <h2 id="summary-title" className="sr-only">
                Resumen del período
              </h2>
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <StatCard label="Total del período" value={formatMoney(income.total)} hint={plural(dayCount, 'día', 'días')} featured />
                <StatCard label="Membresías" value={formatMoney(income.membershipsTotal)} hint={plural(income.membershipCount, 'cobro', 'cobros')} />
                <StatCard label="Pases diarios" value={formatMoney(income.dayPassesTotal)} hint={plural(income.dayPassCount, 'cobro', 'cobros')} />
                <StatCard label="Promedio por día" value={formatMoney(income.total / dayCount)} hint="incluye días sin cobros" />
              </div>
            </section>

            <section aria-labelledby="days-title">
              <h2 id="days-title" className="mb-3 text-lg font-extrabold">
                Ingresos por día
              </h2>
              <DailyBars days={income.byDay} />
            </section>

            <section aria-labelledby="methods-title">
              <h2 id="methods-title" className="mb-3 text-lg font-extrabold">
                Por método de pago
              </h2>
              <MethodBreakdown methods={income.byMethod} total={income.total} />
            </section>
          </div>
        )}
      </div>

      <section aria-labelledby="closings-title" className="mt-8">
        <h2 id="closings-title" className="mb-3 text-lg font-extrabold">
          Cierres de caja
        </h2>
        <ClosingsSection />
      </section>
    </div>
  )
}

export default DuenoIngresos
