import { useState } from 'react'
import { useTranslation } from '@/core/i18n'
import { exerciseSeries, METRIC_INFO, METRICS_FOR, type ExerciseMetric } from '../progressLogic'
import { rangeStartMs, type TimeRange } from '../rangeLogic'
import { trackFor } from '../trackLogic'
import type { ExerciseRef, Workout } from '../../types'
import { useWeightPrefs } from '../../weight/weightPrefs'
import { formatMetric } from '../chart/formatMetric'
import { MetricToggle } from '../chart/MetricToggle'
import { RangeToggle } from '../chart/RangeToggle'
import { TrendChart } from '../chart/TrendChart'

type Props = { readonly workouts: readonly Workout[]; readonly exercise: ExerciseRef }

/** Metric pills + per-session line chart for one exercise. Used by Profile and the exercise page. */
export const ExerciseChart = ({ workouts, exercise }: Props) => {
  const { t } = useTranslation()
  const { unit } = useWeightPrefs()

  const [picked, setPicked] = useState<ExerciseMetric | null>(null)
  const [range, setRange] = useState<TimeRange>('all')

  // Every track has at least one metric, so metrics[0] always exists.
  const metrics: readonly [ExerciseMetric, ...ExerciseMetric[]] = METRICS_FOR[trackFor(exercise.exerciseId)]
  // A metric picked for another exercise type falls back to this type's first metric.
  const metric = picked && metrics.includes(picked) ? picked : metrics[0]
  const { kind } = METRIC_INFO[metric]
  const label = t(`progress.metric.${metric}`)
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
          <TrendChart points={points} kind="line" format={format} title={t('progress.chartTitle', { name: exercise.name, metric: label })} />
          <p className="text-sm text-muted">
            {t('progress.sessionsSummary', {
              n: points.length,
              metric: label,
              first: format(first.value),
              last: format(last.value),
              best: format(Math.max(...points.map((p) => p.value))),
            })}
          </p>
        </>
      ) : (
        <p className="text-sm text-muted">
          {t(range === 'all' ? 'progress.noDataYet' : 'progress.noDataInRange', {
            metric: label,
            metricLower: label.toLowerCase(),
            name: exercise.name,
          })}
        </p>
      )}
      <MetricToggle
        label={t('progress.exerciseMetric')}
        options={metrics.map((m) => ({ value: m, label: t(`progress.metric.${m}`) }))}
        value={metric}
        onChange={setPicked}
      />
    </div>
  )
}
