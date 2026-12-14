import { ChevronDown } from 'lucide-react'
import { useId, useState } from 'react'
import { useWorkouts } from '../../../data/useGymData'
import { DAY_METRIC_INFO, DAY_METRICS, daySeries, type DayMetric } from '../../../progress/progressLogic'
import { rangeStartMs, TIME_RANGE_KEYS, TIME_RANGES, type TimeRange } from '../../../progress/rangeLogic'
import { useWeightPrefs } from '../../../weight/weightPrefs'
import { formatMetric } from '../../log/progress/formatMetric'
import { MetricToggle } from '../../log/progress/MetricToggle'
import { TrendChart } from '../../log/progress/TrendChart'

type Props = { readonly routineId: string; readonly dayId: string; readonly dayName: string }

const formatDay = (time: number) => new Date(time).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })

/** Latest value + date, range picker, one point per workout started from this day, metric pills. */
export const DayTrend = ({ routineId, dayId, dayName }: Props) => {
  const workouts = useWorkouts()
  const { unit } = useWeightPrefs()
  const rangeId = useId()
  const [metric, setMetric] = useState<DayMetric>('volume')
  const [range, setRange] = useState<TimeRange>('3m')

  if (workouts.isPending) return <p className="rounded-2xl bg-surface py-16 text-center text-muted">Loading history…</p>
  if (workouts.isError)
    return (
      <p role="alert" className="rounded-2xl bg-surface p-4 text-danger">
        Couldn't load history: {workouts.error.message}
      </p>
    )

  const { label, kind } = DAY_METRIC_INFO[metric]
  const format = (v: number) => formatMetric(kind, v, unit)
  const points = daySeries(workouts.data, routineId, dayId, metric).filter((p) => p.time >= rangeStartMs(new Date(), range))
  const last = points.at(-1)

  return (
    <section aria-label={`${dayName} ${label.toLowerCase()} over time`} className="space-y-3 rounded-2xl bg-surface p-4">
      <div className="flex items-center gap-2">
        <p className="min-w-0 flex-1 truncate text-xl">
          {last ? (
            <>
              <span className="font-semibold">{format(last.value)}</span>{' '}
              <span className="text-accent">{formatDay(last.time)}</span>
            </>
          ) : (
            <span className="text-muted">—</span>
          )}
        </p>
        <label htmlFor={rangeId} className="sr-only">
          Time range
        </label>
        <span className="relative flex shrink-0 items-center text-accent">
          <select
            id={rangeId}
            value={range}
            onChange={(e) => setRange(e.target.value as TimeRange)}
            className="h-10 appearance-none rounded-lg bg-transparent pr-7 text-right font-medium outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            {TIME_RANGE_KEYS.map((r) => (
              <option key={r} value={r}>
                {r === 'all' ? TIME_RANGES[r].label : `Last ${TIME_RANGES[r].label}`}
              </option>
            ))}
          </select>
          <ChevronDown aria-hidden className="pointer-events-none absolute right-0 size-5" />
        </span>
      </div>

      {points.length > 0 ? (
        <TrendChart points={points} kind="line" format={format} title={`${dayName} ${label}`} />
      ) : (
        <p className="py-10 text-center text-muted">
          {range === 'all' ? `Finish a ${dayName} workout to see your progress here.` : 'No workouts of this day in this range.'}
        </p>
      )}

      <MetricToggle
        label="Chart metric"
        options={DAY_METRICS.map((m) => ({ value: m, label: DAY_METRIC_INFO[m].label }))}
        value={metric}
        onChange={setMetric}
      />
    </section>
  )
}
