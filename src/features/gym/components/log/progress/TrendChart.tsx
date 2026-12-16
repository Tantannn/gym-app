import { useId } from 'react'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { SeriesPoint } from '../../../progress/progressLogic'
import type { Bucket } from '../../../progress/rangeLogic'

/** Beyond this many points the dots blur into the line. */
const MAX_DOTS = 31
const AXIS_TICK = { fill: 'var(--muted)', fontSize: 12 }

const formatShortDate = (time: number) =>
  new Date(time).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
const formatMonth = (time: number) => new Date(time).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })

/** Per bar size: axis tick, tooltip prefix and table header. */
const BAR_LABELS = {
  day: { tick: formatShortDate, prefix: '', header: 'Day' },
  week: { tick: formatShortDate, prefix: 'Week of ', header: 'Week of' },
  month: { tick: formatMonth, prefix: '', header: 'Month' },
} as const satisfies Record<Bucket, { tick: (t: number) => string; prefix: string; header: string }>
const LINE_LABELS = { tick: formatShortDate, prefix: '', header: 'Date' }

type Props = {
  readonly points: readonly SeriesPoint[]
  /** 'line' for per-session values (time-scaled); a bucket draws one bar per day / week / month. */
  readonly kind: 'line' | Bucket
  /** A bucket series draws bars unless told to draw a filled area through the bucket totals. */
  readonly shape?: 'area' | 'bar'
  readonly format: (value: number) => string
  /** Used for the screen-reader table caption and column header. */
  readonly title: string
}

type TooltipProps = {
  readonly active?: boolean
  readonly payload?: readonly { readonly payload: SeriesPoint }[]
  readonly format: (value: number) => string
  readonly prefix: string
  /** Not `label`: Recharts injects its own `label` (the x value) into `content` and would overwrite it. */
  readonly formatTime: (time: number) => string
}

const ChartTooltip = ({ active, payload, format, prefix, formatTime }: TooltipProps) => {
  const p = payload?.[0]?.payload
  if (!active || !p) return null
  return (
    <div className="rounded-lg border border-line bg-surface px-2 py-1 text-sm text-fg shadow">
      <div className="text-muted">
        {prefix}
        {formatTime(p.time)}
      </div>
      <div className="tabular-nums">{format(p.value)}</div>
    </div>
  )
}

/** Recharts SVG is aria-hidden; the <details> table is the accessible version of the data. */
export const TrendChart = ({ points, kind, shape = 'bar', format, title }: Props) => {
  const fillId = useId()
  const data = [...points]
  const labels = kind === 'line' ? LINE_LABELS : BAR_LABELS[kind]
  const tooltip = <ChartTooltip format={format} prefix={labels.prefix} formatTime={labels.tick} />
  const axes = (
    <>
      <CartesianGrid stroke="var(--border)" vertical={false} />
      <YAxis
        tick={AXIS_TICK}
        stroke="var(--border)"
        width={60}
        tickFormatter={format}
        domain={kind === 'line' ? ['auto', 'auto'] : [0, 'auto']}
        allowDecimals={false}
      />
    </>
  )

  const margin = { top: 8, right: 12, bottom: 0, left: -8 }
  const timeAxis = (
    <XAxis
      dataKey="time"
      type="number"
      scale="time"
      domain={['dataMin', 'dataMax']}
      tickFormatter={labels.tick}
      tick={AXIS_TICK}
      stroke="var(--border)"
      minTickGap={24}
      padding={{ left: 8, right: 8 }}
    />
  )

  const renderChart = () => {
    if (kind === 'line')
      return (
        <LineChart data={data} margin={margin}>
          {axes}
          {timeAxis}
          <Tooltip content={tooltip} cursor={{ stroke: 'var(--border)' }} />
          <Line
            type="monotone"
            dataKey="value"
            stroke="var(--accent)"
            strokeWidth={2}
            dot={data.length <= MAX_DOTS ? { r: 3, fill: 'var(--accent)', stroke: 'var(--accent)' } : false}
            activeDot={{ r: 5 }}
            isAnimationActive={false}
          />
        </LineChart>
      )
    if (shape === 'area')
      return (
        <AreaChart data={data} margin={margin}>
          <defs>
            <linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.35} />
              <stop offset="100%" stopColor="var(--accent)" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          {axes}
          {timeAxis}
          <Tooltip content={tooltip} cursor={{ stroke: 'var(--border)' }} />
          <Area
            type="monotone"
            dataKey="value"
            stroke="var(--accent)"
            strokeWidth={2}
            fill={`url(#${fillId})`}
            activeDot={{ r: 5 }}
            isAnimationActive={false}
          />
        </AreaChart>
      )
    return (
      <BarChart data={data} margin={margin}>
        {axes}
        <XAxis dataKey="time" tickFormatter={labels.tick} tick={AXIS_TICK} stroke="var(--border)" minTickGap={12} />
        <Tooltip content={tooltip} cursor={{ fill: 'var(--surface-2)' }} />
        <Bar dataKey="value" fill="var(--accent)" radius={[2, 2, 0, 0]} maxBarSize={28} isAnimationActive={false} />
      </BarChart>
    )
  }
  const chart = renderChart()

  return (
    <div className="space-y-2">
      <div className="h-56 w-full" aria-hidden="true">
        <ResponsiveContainer width="100%" height="100%">
          {chart}
        </ResponsiveContainer>
      </div>
      <details className="text-sm">
        <summary className="cursor-pointer text-muted">Show data</summary>
        <table className="mt-2 w-full text-left tabular-nums">
          <caption className="sr-only">{title}</caption>
          <thead>
            <tr className="text-muted">
              <th scope="col" className="font-normal">
                {labels.header}
              </th>
              <th scope="col" className="text-right font-normal">
                {title}
              </th>
            </tr>
          </thead>
          <tbody>
            {points.map((p) => (
              <tr key={p.time}>
                <td>{labels.tick(p.time)}</td>
                <td className="text-right">{format(p.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  )
}
