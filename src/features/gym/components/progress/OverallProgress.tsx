import { useState } from 'react'
import { overallStats, weeklyTotals, type MetricKind, type WeekTotals } from '../../progress/progressLogic'
import { formatWorkoutTime } from '../../session/sessionLogic'
import type { Workout } from '../../types'
import { useWeightPrefs } from '../../weight/weightPrefs'
import { formatMetric } from './formatMetric'
import { MetricToggle } from './MetricToggle'
import { TrendChart } from './TrendChart'

type WeekMetric = 'workouts' | 'volumeKg' | 'durationSec'

const WEEK_METRICS = {
  durationSec: { label: 'Duration', kind: 'time' },
  volumeKg: { label: 'Volume', kind: 'weight' },
  workouts: { label: 'Workouts', kind: 'count' },
} as const satisfies Record<WeekMetric, { label: string; kind: MetricKind }>

const WEEKS = 12

const Stat = ({ label, value }: { readonly label: string; readonly value: string }) => (
  <div className="rounded-xl bg-surface px-3 py-2">
    <dt className="text-xs text-muted">{label}</dt>
    <dd className="text-lg font-semibold tabular-nums">{value}</dd>
  </div>
)

export const OverallProgress = ({ workouts }: { readonly workouts: readonly Workout[] }) => {
  const { unit } = useWeightPrefs()
  const [metric, setMetric] = useState<WeekMetric>('durationSec')
  const weeks: WeekTotals[] = weeklyTotals(workouts, new Date(), WEEKS)
  const stats = overallStats(workouts, weeks)
  const { label, kind } = WEEK_METRICS[metric]

  return (
    <section aria-labelledby="overall-progress-heading" className="space-y-4 py-2">
      <h2 id="overall-progress-heading" className="text-lg">
        <span className="font-semibold">{formatWorkoutTime(weeks.at(-1)?.durationSec ?? 0)}</span>{' '}
        <span className="text-muted">this week</span>
      </h2>
      <TrendChart
        points={weeks.map((w) => ({ time: w.time, value: w[metric] }))}
        kind="bar"
        format={(v) => formatMetric(kind, v, unit)}
        title={`${label} per week`}
      />
      <MetricToggle
        label="Weekly metric"
        options={(Object.keys(WEEK_METRICS) as WeekMetric[]).map((m) => ({ value: m, label: WEEK_METRICS[m].label }))}
        value={metric}
        onChange={setMetric}
      />
      <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat label="Workouts" value={String(stats.totalWorkouts)} />
        <Stat label="This week" value={String(stats.thisWeek)} />
        <Stat label={`Avg / week (${WEEKS}w)`} value={String(stats.avgPerWeek)} />
        <Stat label="Total volume" value={formatMetric('weight', stats.totalVolumeKg, unit)} />
      </dl>
    </section>
  )
}
