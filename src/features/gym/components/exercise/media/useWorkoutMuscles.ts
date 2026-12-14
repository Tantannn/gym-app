import { useCustomExercises } from '../../../data/useGymData'
import { combinedMedia, muscleDistribution } from '../../../exercises/muscleLogic'
import type { ExerciseRef, WorkoutSet } from '../../../types'

type Exercises = readonly (ExerciseRef & { readonly sets: readonly WorkoutSet[] })[]

/** Body-map input for every exercise in a workout (custom exercises resolved too). */
export const useCombinedMedia = (exercises: readonly ExerciseRef[]) => {
  const custom = useCustomExercises()
  return combinedMedia(exercises, custom.data ?? [])
}

/** Per-muscle share of the work, largest first. */
export const useMuscleDistribution = (exercises: Exercises) => {
  const custom = useCustomExercises()
  return muscleDistribution(exercises, custom.data ?? [])
}
