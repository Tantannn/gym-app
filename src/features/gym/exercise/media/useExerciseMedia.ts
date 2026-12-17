import { useCustomExercises } from '../../data/useGymData'
import { resolveExerciseMedia } from '../exerciseMedia'
import type { ExerciseRef } from '../../types'

export const useExerciseMedia = (ref: ExerciseRef) => {
  const custom = useCustomExercises()
  return resolveExerciseMedia(ref, custom.data ?? [])
}
