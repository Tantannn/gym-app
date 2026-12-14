import { matchesExercise } from '../exercises/exerciseLogic'
import { workingSets, type ExerciseRef, type Workout } from '../types'
import { setScore } from './prLogic'
import { trackFor } from './trackLogic'

/** Sessions in a row without a new best before the app calls it a stall. */
export const STALL_SESSIONS = 3

/**
 * Sessions since this exercise last set a new best (top working set: est. 1RM, or reps / time / distance).
 * A fact, not advice: what to do about a stall depends on the training goal. Ties don't count as progress.
 */
export const sessionsSinceBest = (workouts: readonly Workout[], ref: ExerciseRef): number => {
  const track = trackFor(ref.exerciseId)
  const oldestFirst = [...workouts].sort((a, b) => a.startedAt.localeCompare(b.startedAt))
  let best = 0
  let since = 0
  for (const w of oldestFirst) {
    const e = w.exercises.find((x) => matchesExercise(x, ref))
    if (!e) continue
    const top = Math.max(0, ...workingSets(e.sets).filter((s) => s.isDone).map((s) => setScore(s, track)))
    if (top === 0) continue
    if (top > best) {
      best = top
      since = 0
    } else since++
  }
  return since
}
