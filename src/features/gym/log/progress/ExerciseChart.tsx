import { useState } from 'react'
import { exerciseSeries, METRIC_INFO, METRICS_FOR, type ExerciseMetric } from '../progressLogic'
import { rangeStartMs, type TimeRange } from '../rangeLogic'
import { trackFor } from '../trackLogic'
import type { ExerciseRef, Workout } from '../../types'
import { useWeightPrefs } from '../../weight/weightPrefs'
import { formatMetric } from './formatMetric'
import { MetricToggle } from './MetricToggle'
import { RangeToggle } from './RangeToggle'
import { TrendChart } from './TrendChart'

type Props = { readonly workouts: readonly Workout[]; readonly exercise: ExerciseRef }

/** Metric pills + per-session line chart for one exercise. Used by Profile and the exercise page. */
export const ExerciseChart = ({ workouts, exercise }: Props) => {
  const { unit } = useWeightPrefs()

  const [picked, setPicked] = useState<ExerciseMetric | null>(null)
  const [range, setRange] = useState<TimeRange>('all')

  // Every track has at least one metric, so metrics[0] always exists.
  const metrics: readonly [ExerciseMetric, ...ExerciseMetric[]] = METRICS_FOR[trackFor(exercise.exerciseId)]
  // A metric picked for another exercise type falls back to this type's first metric.
  const metric = picked && metrics.includes(picked) ? picked : metrics[0]
  const { label, kind } = METRIC_INFO[metric]
  const from = rangeStartMs(new Date(), range)
  const points = exerciseSeries(workouts, exercise, metric).filter((p) => p.time >= from)
  const format = (v: number) => formatMetric(kind, v, unit)
  const first = points[0]
  const last = points.at(-1)

  return (
    <div className="space-y-3">
      <RangeToggle value={range} onChange={setRange} />
      {first && last ? (
        <>
          <TrendChart points={points} kind="line" format={format} title={`${exercise.name} ${label}`} />
          <p className="text-sm text-muted">
            {points.length} sessions · {label} {format(first.value)} → {format(last.value)} · best{' '}
            {format(Math.max(...points.map((p) => p.value)))}
          </p>
        </>
      ) : (
        <p className="text-sm text-muted">
          No {label.toLowerCase()} logged for {exercise.name} {range === 'all' ? 'yet' : 'in this range'}.
        </p>
      )}
      <MetricToggle
        label="Exercise metric"
        options={metrics.map((m) => ({ value: m, label: METRIC_INFO[m].label }))}
        value={metric}
        onChange={setPicked}
      />
    </div>
  )
}
