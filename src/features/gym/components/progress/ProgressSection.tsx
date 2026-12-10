import type { Workout } from '../../types'
import { ConsistencySection } from './consistency/ConsistencySection'
import { ExerciseProgress } from './ExerciseProgress'
import { OverallProgress } from './OverallProgress'
import { RecentMuscleSplit } from './RecentMuscleSplit'

export const ProgressSection = ({ workouts }: { readonly workouts: readonly Workout[] }) => {
  if (workouts.length === 0) return null
  return (
    <div className="space-y-6">
      <OverallProgress workouts={workouts} />
      <ConsistencySection workouts={workouts} />
      <RecentMuscleSplit workouts={workouts} />
      <ExerciseProgress workouts={workouts} />
    </div>
  )
}
