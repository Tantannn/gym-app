import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useLanguage, useTranslation } from '@/core/i18n'
import type { BodyWeightPoint } from './bodyWeightLogic'

const AXIS_TICK = { fill: 'var(--muted)', fontSize: 12 }

type Props = { readonly points: readonly BodyWeightPoint[]; readonly format: (kg: number) => string }

type TooltipProps = {
  readonly active?: boolean
  readonly payload?: readonly { readonly payload: BodyWeightPoint }[]
  readonly format: (kg: number) => string
  readonly formatDay: (time: number) => string
}

const ChartTooltip = ({ active, payload, format, formatDay }: TooltipProps) => {
  const { t } = useTranslation()

  const p = payload?.[0]?.payload
  if (!active || !p) return null
  return (
    <div className="rounded-lg border border-line bg-surface px-2 py-1 text-sm text-fg tabular-nums shadow">
      <div className="text-muted">{formatDay(p.time)}</div>
      <div>{format(p.kg)}</div>
      <div className="text-accent">{t('progress.bodyWeight.avgValue', { weight: format(p.avgKg) })}</div>
    </div>
  )
}

/** Grey dots = each weigh-in, line = 7-day average. The SVG is aria-hidden; the <details> table is its accessible version. */
export const BodyWeightChart = ({ points, format }: Props) => {
  const { t } = useTranslation()
  const lang = useLanguage()

  const formatDay = (time: number) => new Date(time).toLocaleDateString(lang, { month: 'short', day: 'numeric' })

  return (
    <div className="space-y-2">
      <div className="h-56 w-full" aria-hidden="true">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={[...points]} margin={{ top: 8, right: 12, bottom: 0, left: -8 }}>
            <CartesianGrid stroke="var(--border)" vertical={false} />
            <YAxis tick={AXIS_TICK} stroke="var(--border)" width={64} tickFormatter={format} domain={['auto', 'auto']} />
            <XAxis
              dataKey="time"
              type="number"
              scale="time"
              domain={['dataMin', 'dataMax']}
              tickFormatter={formatDay}
              tick={AXIS_TICK}
              stroke="var(--border)"
              minTickGap={24}
              padding={{ left: 8, right: 8 }}
            />
            <Tooltip content={<ChartTooltip format={format} formatDay={formatDay} />} cursor={{ stroke: 'var(--border)' }} />
            <Line dataKey="kg" stroke="none" dot={{ r: 2.5, fill: 'var(--muted)', stroke: 'none' }} activeDot={false} isAnimationActive={false} />
            <Line
              type="monotone"
              dataKey="avgKg"
              stroke="var(--accent)"
              strokeWidth={2.5}
              dot={points.length === 1}
              activeDot={{ r: 5 }}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <p className="text-xs text-muted">{t('progress.bodyWeight.legend')}</p>
      <details className="text-sm">
        <summary className="cursor-pointer text-muted">{t('progress.showData')}</summary>
        <table className="mt-2 w-full text-left tabular-nums">
          <caption className="sr-only">{t('progress.bodyWeight.title')}</caption>
          <thead>
            <tr className="text-muted">
              <th scope="col" className="font-normal">
                {t('progress.chartHeader.day')}
              </th>
              <th scope="col" className="text-right font-normal">
                {t('progress.bodyWeight.weight')}
              </th>
              <th scope="col" className="text-right font-normal">
                {t('progress.bodyWeight.average')}
              </th>
            </tr>
          </thead>
          <tbody>
            {points.map((p) => (
              <tr key={p.time}>
                <td>{formatDay(p.time)}</td>
                <td className="text-right">{format(p.kg)}</td>
                <td className="text-right">{format(p.avgKg)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  )
}
