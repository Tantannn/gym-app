import { useState } from 'react'
import { useTranslation } from '@/core/i18n'
import { inPreviousRange, inRange, TIME_RANGES, type TimeRange } from '../rangeLogic'
import type { Workout } from '../../types'
import { RangeToggle } from '../progress/RangeToggle'
import { MuscleCompare } from './MuscleCompare'

/** Where the work went over a chosen period, against the same length of time just before it. */
export const MuscleDistribution = ({ workouts }: { readonly workouts: readonly Workout[] }) => {
  const { t } = useTranslation()

  const [range, setRange] = useState<TimeRange>('30d')

  const now = new Date()
  const recent = inRange(workouts, now, range)
  const before = inPreviousRange(workouts, now, range)
  const label = t(`progress.range.${range}`)
  const count = recent.length
  const period =
    range === 'all' ? t('progress.workoutsInTotal', { count }) : t('progress.workoutsInLast', { count, range: label })
  const { days } = TIME_RANGES[range]
  const firstMs = Math.min(now.getTime(), ...recent.map((w) => Date.parse(w.startedAt)))
  const weeks = (days ?? (now.getTime() - firstMs) / 86_400_000) / 7

  return (
    <section aria-labelledby="muscle-distribution-heading" className="space-y-3 py-2">
      <h2 id="muscle-distribution-heading" className="text-xl font-semibold">
        {t('progress.muscleDistribution')}
      </h2>
      <RangeToggle value={range} onChange={setRange} />
      <p className="text-sm text-muted">
        {period}
        {before && ` · ${t('progress.vsBefore', { range: label })}`}
      </p>
      <div className="rounded-xl bg-surface p-4">
        <MuscleCompare
          current={recent.flatMap((w) => w.exercises)}
          previous={before && before.flatMap((w) => w.exercises)}
          previousLabel={t('progress.previousPeriod', { range: label })}
          weeks={weeks}
        />
      </div>
    </section>
  )
}
