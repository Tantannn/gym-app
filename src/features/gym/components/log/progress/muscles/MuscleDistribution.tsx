import { useState } from 'react'
import { inPreviousRange, inRange, TIME_RANGES, type TimeRange } from '../../../../progress/rangeLogic'
import type { Workout } from '../../../../types'
import { RangeToggle } from '../RangeToggle'
import { MuscleCompare } from './MuscleCompare'

/** Where the work went over a chosen period, against the same length of time just before it. */
export const MuscleDistribution = ({ workouts }: { readonly workouts: readonly Workout[] }) => {
  const [range, setRange] = useState<TimeRange>('30d')
  const now = new Date()
  const recent = inRange(workouts, now, range)
  const before = inPreviousRange(workouts, now, range)
  const { label } = TIME_RANGES[range]
  const period = range === 'all' ? 'in total' : `in the last ${label}`
  const { days } = TIME_RANGES[range]
  const firstMs = Math.min(now.getTime(), ...recent.map((w) => Date.parse(w.startedAt)))
  const weeks = (days ?? (now.getTime() - firstMs) / 86_400_000) / 7

  return (
    <section aria-labelledby="muscle-distribution-heading" className="space-y-3 py-2">
      <h2 id="muscle-distribution-heading" className="text-xl font-semibold">
        Muscle distribution
      </h2>
      <RangeToggle value={range} onChange={setRange} />
      <p className="text-sm text-muted">
        {recent.length} workout{recent.length === 1 ? '' : 's'} {period}
        {before && ` · vs the ${label} before`}
      </p>
      <div className="rounded-xl bg-surface p-4">
        <MuscleCompare
          current={recent.flatMap((w) => w.exercises)}
          previous={before && before.flatMap((w) => w.exercises)}
          previousLabel={`Previous ${label}`}
          weeks={weeks}
        />
      </div>
    </section>
  )
}
