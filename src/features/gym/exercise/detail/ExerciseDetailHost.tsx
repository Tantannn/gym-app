import { ExerciseDetail } from './ExerciseDetail'
import { closeExerciseDetail, useExerciseDetail } from './exerciseDetailStore'

/** Mount once in the gym shell, last: renders the detail screen any ExerciseInfoButton opened, on top. */
export const ExerciseDetailHost = () => {
  const exercise = useExerciseDetail()

  if (!exercise) return null
  // key: a different exercise starts on a fresh screen (Summary tab, no workout open).
  return <ExerciseDetail key={exercise.exerciseId ?? exercise.name} exercise={exercise} onClose={closeExerciseDetail} />
}
