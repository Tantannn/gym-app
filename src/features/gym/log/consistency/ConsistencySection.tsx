import { useTranslation } from '@/core/i18n'
import type { Workout } from '../../types'
import { StreakHeader } from './StreakHeader'
import { TrainingCalendar } from './TrainingCalendar'
import { WeekSummary } from './WeekSummary'

/** Streak and the training calendar as one card (flames mark the weeks that count), then this week's muscles. */
export const ConsistencySection = ({ workouts }: { readonly workouts: readonly Workout[] }) => {
  const { t } = useTranslation()

  return (
    <section aria-labelledby="consistency-heading" className="space-y-3 py-2">
      <h2 id="consistency-heading" className="text-xl font-semibold">
        {t('history.consistency.heading')}
      </h2>
      <div className="space-y-4 rounded-xl bg-surface p-4">
        <StreakHeader workouts={workouts} />
        <TrainingCalendar workouts={workouts} />
      </div>
      <WeekSummary workouts={workouts} />
    </section>
  )
}
