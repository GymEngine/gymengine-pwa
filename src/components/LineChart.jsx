import { useId } from 'react'
import { formatDate, parseDate } from '../lib/dates'

// Un gráfico de línea hecho a mano con SVG, sin librerías.
// data = [{ date: 'YYYY-MM-DD', value: 79.6 }, ...] ordenado del más antiguo al más reciente.

const WIDTH = 320
const HEIGHT = 190
const PADDING = { top: 24, right: 16, bottom: 30, left: 40 }

function LineChart({ data, unit }) {
  const titleId = useId()

  const times = data.map((point) => parseDate(point.date).getTime())
  const values = data.map((point) => point.value)

  // Un poco de aire arriba y abajo para que la línea no toque los bordes
  const minValue = Math.floor(Math.min(...values) - 1)
  const maxValue = Math.ceil(Math.max(...values) + 1)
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

  // Tres líneas guía horizontales: mínimo, medio y máximo
  const ticks = [minValue, (minValue + maxValue) / 2, maxValue]

  const first = data[0]
  const last = data[data.length - 1]

  return (
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-labelledby={titleId} className="h-auto w-full">
      <title id={titleId}>
        {data.length === 1
          ? `Una medida: ${last.value} ${unit} el ${formatDate(last.date)}`
          : `Evolución de ${first.value} ${unit} el ${formatDate(first.date)} a ${last.value} ${unit} el ${formatDate(last.date)}`}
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

      {points.map((point) => (
        <circle key={point.date} cx={point.x} cy={point.y} r={point === lastPoint ? 5 : 3} className="fill-brand-600" />
      ))}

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