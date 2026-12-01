import { useId } from 'react'
import { formatDate, parseDate } from '../lib/dates'

// Un gráfico de línea hecho a mano con SVG, sin librerías.
// data = [{ date: 'YYYY-MM-DD', value: 79.6 }, ...] ordenado del más antiguo al más reciente.

const WIDTH = 320
const HEIGHT = 190
const PADDING = { top: 24, right: 16, bottom: 30, left: 40 }

function LineChart({ data, unit, selectedDate, onSelect, goal = null }) {
  const titleId = useId()

  const times = data.map((point) => parseDate(point.date).getTime())
  const values = data.map((point) => point.value)

  // Si hay meta, se incluye en la escala para que la línea punteada nunca se salga del dibujo
  const allValues = goal === null ? values : [...values, goal]

  // Un poco de aire arriba y abajo para que la línea no toque los bordes
  const minValue = Math.floor(Math.min(...allValues) - 1)
  const maxValue = Math.ceil(Math.max(...allValues) + 1)
  const minTime = times[0]
  const maxTime = times[times.length - 1]

  const plotWidth = WIDTH - PADDING.left - PADDING.right
  const plotHeight = HEIGHT - PADDING.top - PADDING.bottom

  // "Escalas": convierten un dato real (fecha, kg) en una posición dentro del dibujo
  function scaleX(time) {
    if (maxTime === minTime) return PADDING.left + plotWidth / 2
    return PADDING.left + ((time - minTime) / (maxTime - minTime)) * plotWidth
  }

  function scaleY(value) {
    return PADDING.top + (1 - (value - minValue) / (maxValue - minValue)) * plotHeight
  }

  const points = data.map((point, index) => ({ ...point, x: scaleX(times[index]), y: scaleY(point.value) }))
  const linePath = points.map((point, index) => `${index === 0 ? 'M' : 'L'}${point.x.toFixed(1)} ${point.y.toFixed(1)}`).join(' ')
  const lastPoint = points[points.length - 1]
  const goalY = goal === null ? null : scaleY(goal)

  // Tres líneas guía horizontales: mínimo, medio y máximo
  const ticks = [minValue, (minValue + maxValue) / 2, maxValue]

  const first = data[0]
  const last = data[data.length - 1]

  return (
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="group" aria-labelledby={titleId} className="h-auto w-full">
      <title id={titleId}>
        {data.length === 1
          ? `Una medida: ${last.value} ${unit} el ${formatDate(last.date)}`
          : `Evolución de ${first.value} ${unit} el ${formatDate(first.date)} a ${last.value} ${unit} el ${formatDate(last.date)}`}
        {goal !== null ? `. Meta: ${goal} ${unit}` : ''}
      </title>

      {ticks.map((tick) => (
        <g key={tick}>
          <line x1={PADDING.left} x2={WIDTH - PADDING.right} y1={scaleY(tick)} y2={scaleY(tick)} className="stroke-brand-100" />
          <text x={PADDING.left - 6} y={scaleY(tick) + 3} textAnchor="end" className="fill-slate-500 text-[10px]">
            {tick}
          </text>
        </g>
      ))}

      {points.length > 1 && (
        <path d={linePath} fill="none" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="stroke-brand-600" />
      )}

      {goal !== null && (
        <g>
          <line
            x1={PADDING.left}
            x2={WIDTH - PADDING.right}
            y1={goalY}
            y2={goalY}
            strokeWidth="1.5"
            strokeDasharray="4 4"
            className="stroke-emerald-500"
          />
          <text
            x={PADDING.left + 4}
            y={goalY < PADDING.top + 12 ? goalY + 12 : goalY - 5}
            textAnchor="start"
            className="fill-emerald-700 text-[10px] font-bold"
          >
            Meta {goal} {unit}
          </text>
        </g>
      )}

      {points.map((point) => {
        const isSelected = point.date === selectedDate

        function toggle() {
          onSelect(isSelected ? null : point.date)
        }

        return (
          <g
            key={point.date}
            role="button"
            tabIndex={0}
            aria-pressed={isSelected}
            aria-label={`${formatDate(point.date)}: ${point.value} ${unit}`}
            onClick={toggle}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault()
                toggle()
              }
            }}
            className="group cursor-pointer outline-none"
          >
            {/* Círculo invisible y más grande: el área que se puede tocar con el dedo */}
            <circle cx={point.x} cy={point.y} r="14" className="fill-transparent" />
            {/* Aro que solo se ve al enfocar con el teclado */}
            <circle cx={point.x} cy={point.y} r="10" fill="none" strokeWidth="2" className="stroke-brand-600 opacity-0 group-focus-visible:opacity-100" />
            <circle
              cx={point.x}
              cy={point.y}
              r={isSelected ? 6 : point === lastPoint ? 5 : 3}
              strokeWidth="2"
              className={isSelected ? 'fill-accent-500 stroke-brand-600' : 'fill-brand-600 stroke-transparent'}
            />
          </g>
        )
      })}

      <text x={lastPoint.x} y={lastPoint.y - 10} textAnchor={lastPoint.x > WIDTH - 40 ? 'end' : 'middle'} className="fill-slate-900 text-[11px] font-bold">
        {last.value} {unit}
      </text>

      <text x={PADDING.left} y={HEIGHT - 8} textAnchor="start" className="fill-slate-500 text-[10px]">
        {formatDate(first.date)}
      </text>
      {data.length > 1 && (
        <text x={WIDTH - PADDING.right} y={HEIGHT - 8} textAnchor="end" className="fill-slate-500 text-[10px]">
          {formatDate(last.date)}
        </text>
      )}
    </svg>
  )
}

export default LineChart