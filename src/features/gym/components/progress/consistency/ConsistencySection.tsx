import type { Workout } from '../../../types'
import { StreakCard } from './StreakCard'
import { TrainingCalendar } from './TrainingCalendar'
import { WeekSummary } from './WeekSummary'

/** Streak, this week's muscle groups, and the training calendar. */
export const ConsistencySection = ({ workouts }: { readonly workouts: readonly Workout[] }) => (
  <section aria-labelledby="consistency-heading" className="space-y-3 py-2">
    <h2 id="consistency-heading" className="text-xl font-semibold">
      Consistency
    </h2>
    <StreakCard workouts={workouts} />
    <WeekSummary workouts={workouts} />
    <TrainingCalendar workouts={workouts} />
  </section>
)
