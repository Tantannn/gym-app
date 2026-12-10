import { useState } from 'react'
import { inRange, TIME_RANGES, type TimeRange } from '../../progress/rangeLogic'
import type { Workout } from '../../types'
import { MuscleSplit } from '../media/MuscleSplit'
import { RangeToggle } from './RangeToggle'

/** Which muscles got the work over a chosen period, across all workouts in it. */
export const RecentMuscleSplit = ({ workouts }: { readonly workouts: readonly Workout[] }) => {
  const [range, setRange] = useState<TimeRange>('30d')
  const recent = inRange(workouts, new Date(), range)
  const exercises = recent.flatMap((w) => w.exercises)
  const period = range === 'all' ? 'in total' : `in the last ${TIME_RANGES[range].label}`

  return (
    <section aria-labelledby="recent-split-heading" className="space-y-3 py-2">
      <h2 id="recent-split-heading" className="text-xl font-semibold">
        Muscle split
      </h2>
      <RangeToggle value={range} onChange={setRange} />
      <p className="text-sm text-muted">
        {recent.length} workout{recent.length === 1 ? '' : 's'} {period}
      </p>
      <div className="rounded-xl bg-surface p-4">
        {recent.length === 0 ? (
          <p className="py-4 text-center text-muted">No workouts in this period.</p>
        ) : (
          <MuscleSplit exercises={exercises} />
        )}
      </div>
    </section>
  )
}
