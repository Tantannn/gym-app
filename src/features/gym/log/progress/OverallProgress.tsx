import { useState } from 'react'
import { weeklyTotals, type MetricKind } from '../progressLogic'
import { rangeStats, rangeTotals, TIME_RANGES, type Bucket, type TimeRange } from '../rangeLogic'
import type { Workout } from '../../types'
import { useWeightPrefs } from '../../weight/weightPrefs'
import { formatMetric } from './formatMetric'
import { MetricToggle } from './MetricToggle'
import { RangeToggle } from './RangeToggle'
import { TrendChart } from './TrendChart'

// No duration: a workout left running (Finish not pressed) records hours, so totals mislead.
type BarMetric = 'workouts' | 'volumeKg'

const BAR_METRICS = {
  volumeKg: { label: 'Volume', kind: 'weight' },
  workouts: { label: 'Workouts', kind: 'count' },
} as const satisfies Record<BarMetric, { label: string; kind: MetricKind }>

const PER = { day: 'day', week: 'week', month: 'month' } as const satisfies Record<Bucket, string>

const Stat = ({ label, value }: { readonly label: string; readonly value: string }) => (
  <div className="rounded-xl bg-surface px-3 py-2">
    <dt className="text-xs text-muted">{label}</dt>
    <dd className="text-lg font-semibold tabular-nums">{value}</dd>
  </div>
)

export const OverallProgress = ({ workouts }: { readonly workouts: readonly Workout[] }) => {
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
        <span className="text-muted">this week</span>
      </h2>
      <RangeToggle value={range} onChange={setRange} />
      <TrendChart
        points={totals.map((t) => ({ time: t.time, value: t[metric] }))}
        kind={bucket}
        shape="area"
        format={(v) => formatMetric(kind, v, unit)}
        title={`${label} per ${PER[bucket]}`}
      />
      <MetricToggle
        label="Chart metric"
        options={(Object.keys(BAR_METRICS) as BarMetric[]).map((m) => ({ value: m, label: BAR_METRICS[m].label }))}
        value={metric}
        onChange={setMetric}
      />
      <dl aria-label={`Totals for ${TIME_RANGES[range].label}`} className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat label="Workouts" value={String(stats.workouts)} />
        <Stat label={`Avg / ${PER[bucket]}`} value={String(stats.avgPerBucket)} />
        <Stat label="Volume" value={formatMetric('weight', stats.volumeKg, unit)} />
        <Stat label="This week" value={`${thisWeek.workouts} workout${thisWeek.workouts === 1 ? '' : 's'}`} />
      </dl>
    </section>
  )
}
