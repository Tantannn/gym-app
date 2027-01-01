import { useState } from 'react'
import { formatNumber, useTranslation } from '@/core/i18n'
import { weeklyTotals, type MetricKind } from '../progressLogic'
import { rangeStats, rangeTotals, TIME_RANGES, type TimeRange } from '../rangeLogic'
import type { Workout } from '../../types'
import { useWeightPrefs } from '../../weight/weightPrefs'
import { formatMetric } from '../chart/formatMetric'
import { MetricToggle } from '../chart/MetricToggle'
import { RangeToggle } from '../chart/RangeToggle'
import { TrendChart } from '../chart/TrendChart'

// No duration: a workout left running (Finish not pressed) records hours, so totals mislead.
type BarMetric = 'workouts' | 'volumeKg'

/** Label: `progress.workouts` / `progress.volume`. */
const BAR_METRICS = {
  volumeKg: { label: 'volume', kind: 'weight' },
  workouts: { label: 'workouts', kind: 'count' },
} as const satisfies Record<BarMetric, { label: 'volume' | 'workouts'; kind: MetricKind }>

const Stat = ({ label, value }: { readonly label: string; readonly value: string }) => (
  <div className="rounded-xl bg-surface px-3 py-2">
    <dt className="text-xs text-muted">{label}</dt>
    <dd className="text-lg font-semibold tabular-nums">{value}</dd>
  </div>
)

export const OverallProgress = ({ workouts }: { readonly workouts: readonly Workout[] }) => {
  const { t } = useTranslation()
  const { unit } = useWeightPrefs()

  const [metric, setMetric] = useState<BarMetric>('volumeKg')
  const [range, setRange] = useState<TimeRange>('3m')

  const now = new Date()
  const thisWeek = weeklyTotals(workouts, now, 1)[0] ?? { time: now.getTime(), workouts: 0, volumeKg: 0, durationSec: 0 }
  const totals = rangeTotals(workouts, now, range)
  const stats = rangeStats(totals)
  const { bucket } = TIME_RANGES[range]
  const { label, kind } = BAR_METRICS[metric]

  return (
    <section aria-labelledby="overall-progress-heading" className="space-y-4 py-2">
      <h2 id="overall-progress-heading" className="text-lg">
        <span className="font-semibold">{formatMetric('weight', thisWeek.volumeKg, unit)}</span>{' '}
        <span className="text-muted">{t('progress.thisWeek')}</span>
      </h2>
      <RangeToggle value={range} onChange={setRange} />
      <TrendChart
        points={totals.map((p) => ({ time: p.time, value: p[metric] }))}
        kind={bucket}
        shape="area"
        format={(v) => formatMetric(kind, v, unit)}
        title={t(`progress.per.${bucket}`, { metric: t(`progress.${label}`) })}
      />
      <MetricToggle
        label={t('progress.chartMetric')}
        options={(Object.keys(BAR_METRICS) as BarMetric[]).map((m) => ({ value: m, label: t(`progress.${BAR_METRICS[m].label}`) }))}
        value={metric}
        onChange={setMetric}
      />
      <dl aria-label={t('progress.totalsFor', { range: t(`progress.range.${range}`) })} className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat label={t('progress.workouts')} value={formatNumber(stats.workouts)} />
        <Stat label={t(`progress.avgPer.${bucket}`)} value={formatNumber(stats.avgPerBucket)} />
        <Stat label={t('progress.volume')} value={formatMetric('weight', stats.volumeKg, unit)} />
        <Stat label={t('progress.thisWeekStat')} value={t('progress.workoutCount', { count: thisWeek.workouts })} />
      </dl>
    </section>
  )
}
